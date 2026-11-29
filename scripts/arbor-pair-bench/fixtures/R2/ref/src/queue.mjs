import { InvalidArgument, JobNotFound, JobNotRunning, LeaseLost, DedupeConflict } from './errors.mjs';

const isStr = (v) => typeof v === 'string' && v !== '';

export function createQueue({ clock, maxAttempts = 3, leaseMs = 30000, backoffBaseMs = 1000, backoffCapMs = 60000 } = {}) {
  const jobs = new Map();
  const log = [];
  let created = 0;
  let tokenCounter = 0;

  const stateOf = (j) => (j.status === 'waiting' ? (j.runAt > clock.now() ? 'scheduled' : 'ready') : j.status);
  const snap = (j) => ({ id: j.id, type: j.type, payload: j.payload, priority: j.priority, runAt: j.runAt, state: stateOf(j), attempt: j.attempt, dedupeKey: j.dedupeKey, token: j.token, leaseUntil: j.leaseUntil, workerId: j.workerId, lastError: j.lastError, result: j.result });
  const emit = (j, type) => log.push({ seq: log.length + 1, t: clock.now(), jobId: j.id, type, attempt: j.attempt });
  const clear = (j) => { j.token = null; j.leaseUntil = null; j.workerId = null; };
  const terminal = (j) => j.status === 'done' || j.status === 'dead';
  const need = (id) => { const j = jobs.get(id); if (!j) throw new JobNotFound(String(id)); return j; };
  const liveWithKey = (key, except) => [...jobs.values()].find((j) => j.dedupeKey === key && !terminal(j) && j !== except);

  function expire() {
    const now = clock.now();
    const due = [...jobs.values()].filter((j) => j.status === 'running' && now >= j.leaseUntil).sort((a, b) => a.leaseUntil - b.leaseUntil || a.seq - b.seq);
    for (const j of due) {
      emit(j, 'lease_expired');
      clear(j);
      if (j.attempt >= maxAttempts) { j.status = 'dead'; j.lastError = 'lease expired'; emit(j, 'dead'); }
      else { j.status = 'waiting'; j.runAt = now; }
    }
  }

  const api = {
    enqueue({ type, payload = null, priority = 0, runAt, id, dedupeKey } = {}) {
      expire();
      const now = clock.now();
      if (runAt === undefined) runAt = now;
      if (!isStr(type) || !Number.isInteger(priority) || !Number.isInteger(runAt) || runAt < 0) throw new InvalidArgument('bad job');
      if (dedupeKey !== undefined && !isStr(dedupeKey)) throw new InvalidArgument('bad dedupeKey');
      if (id !== undefined && (!isStr(id) || jobs.has(id))) throw new InvalidArgument('bad id');
      if (dedupeKey !== undefined) { const live = liveWithKey(dedupeKey); if (live) return snap(live); }
      created += 1;
      const j = { id: id ?? `j${created}`, seq: created, type, payload, priority, runAt, status: 'waiting', attempt: 0, dedupeKey: dedupeKey ?? null, token: null, leaseUntil: null, workerId: null, lastError: null, result: null, completedToken: null };
      jobs.set(j.id, j);
      emit(j, 'enqueued');
      return snap(j);
    },
    claim(workerId, { types } = {}) {
      expire();
      if (!isStr(workerId) || (types !== undefined && !Array.isArray(types))) throw new InvalidArgument('bad claim');
      const cands = [...jobs.values()].filter((j) => stateOf(j) === 'ready' && (!types || types.includes(j.type)));
      cands.sort((a, b) => b.priority - a.priority || a.runAt - b.runAt || a.seq - b.seq);
      const j = cands[0];
      if (!j) return null;
      j.status = 'running'; j.attempt += 1; j.workerId = workerId; j.leaseUntil = clock.now() + leaseMs; j.token = ++tokenCounter;
      emit(j, 'claimed');
      return snap(j);
    },
    heartbeat(id, token) {
      expire();
      const j = need(id);
      if (j.status !== 'running' || j.token !== token) throw new LeaseLost(id);
      j.leaseUntil = clock.now() + leaseMs;
      return snap(j);
    },
    complete(id, token, result = null) {
      expire();
      const j = need(id);
      if (j.status === 'running' && j.token === token) { j.status = 'done'; j.result = result; j.completedToken = token; clear(j); emit(j, 'completed'); return snap(j); }
      if (j.status === 'done' && j.completedToken === token) return snap(j);
      if (j.status === 'dead') throw new JobNotRunning(id);
      throw new LeaseLost(id);
    },
    fail(id, token, error, { retry = true } = {}) {
      expire();
      const j = need(id);
      if (j.status === 'dead') throw new JobNotRunning(id);
      if (j.status !== 'running' || j.token !== token) throw new LeaseLost(id);
      j.lastError = String(error?.message ?? error);
      clear(j);
      if (retry === false || j.attempt >= maxAttempts) { j.status = 'dead'; emit(j, 'dead'); return snap(j); }
      const hint = Number.isInteger(error?.retryAfterMs) && error.retryAfterMs >= 0 ? error.retryAfterMs : 0;
      const delay = Math.max(Math.min(backoffCapMs, backoffBaseMs * 2 ** (j.attempt - 1)), hint);
      j.status = 'waiting'; j.runAt = clock.now() + delay;
      emit(j, 'retry_scheduled');
      return snap(j);
    },
    requeueDead(id) {
      expire();
      const j = need(id);
      if (j.status !== 'dead') throw new InvalidArgument(`${id} is not dead`);
      if (j.dedupeKey !== null && liveWithKey(j.dedupeKey, j)) throw new DedupeConflict(j.dedupeKey);
      j.attempt = 0; j.lastError = null; j.runAt = clock.now(); j.status = 'waiting';
      emit(j, 'requeued');
      return snap(j);
    },
    get(id) { expire(); return snap(need(id)); },
    stats() {
      expire();
      const s = { scheduled: 0, ready: 0, running: 0, done: 0, dead: 0 };
      for (const j of jobs.values()) s[stateOf(j)] += 1;
      return s;
    },
    events() { expire(); return log.map((e) => ({ ...e })); },
    runWorker({ workerId, handler, concurrency = 1 }) {
      return new Promise((resolve, reject) => {
        let inflight = 0;
        let processed = 0;
        const settle = (op) => {
          try { op(); } catch (e) { if (!(e instanceof LeaseLost)) { reject(e); return; } }
          inflight -= 1;
          pump();
        };
        const pump = () => {
          while (inflight < concurrency) {
            const job = api.claim(workerId);
            if (!job) break;
            inflight += 1; processed += 1;
            Promise.resolve().then(() => handler(job)).then(
              (v) => settle(() => api.complete(job.id, job.token, v)),
              (e) => settle(() => api.fail(job.id, job.token, e)),
            );
          }
          if (inflight === 0) resolve({ processed });
        };
        pump();
      });
    },
  };
  return api;
}
