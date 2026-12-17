const encode = (seq) => Buffer.from(`seq:${seq}`).toString('base64url');
function decode(cursor) {
  const m = /^seq:(\d+)$/.exec(Buffer.from(String(cursor), 'base64url').toString());
  if (!m) throw new RangeError('bad cursor');
  return Number(m[1]);
}

export function listReservations(reservations, { cursor, limit = 20, status } = {}) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new RangeError('limit must be an integer 1..100');
  const after = cursor == null ? 0 : decode(cursor);
  const all = reservations.records().filter((r) => r.seq > after && (!status || r.status === status)).sort((a, b) => a.seq - b.seq);
  const items = all.slice(0, limit).map(reservations.view);
  return { items, nextCursor: all.length > limit ? encode(items[items.length - 1].seq) : null };
}
