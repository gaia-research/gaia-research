// Usage: node run-eval.mjs <worktree> -> JSON on stdout. Copies the hidden tests in, runs them + visible tests, removes them.
import { cpSync, rmSync, mkdirSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
const wt = path.resolve(process.argv[2]); const here = path.dirname(fileURLToPath(import.meta.url));
const hid = path.join(wt, '.eval-hidden'); mkdirSync(hid, { recursive: true });
cpSync(path.join(here, 'accept.test.mjs'), path.join(hid, 'accept.test.mjs'));
const run = (args) => spawnSync('node', ['--test', '--test-reporter=tap', ...args], { cwd: wt, encoding: 'utf8', timeout: 120000 });
const hidden = run(['.eval-hidden/accept.test.mjs']);
const visible = run(['test/*.test.mjs']);
rmSync(hid, { recursive: true, force: true });
const parse = (t) => Object.fromEntries([...t.matchAll(/^(not ok|ok) \d+ - (\S+)/gm)].map((m) => [m[2], m[1] === 'ok']));
const h = parse(hidden.stdout);
const defects = JSON.parse(readFileSync(path.join(here,'defects.json'),'utf8')).defects.map((d) => d.id), regs = Object.keys(h).filter((k) => k.startsWith('R'));
console.log(JSON.stringify({ defectsFixed: defects.filter((d) => h[d]), defectsOpen: defects.filter((d) => !h[d]), regressionsFailed: regs.filter((r) => !h[r]), regressionsTotal: regs.length, visiblePass: visible.status === 0, hiddenRaw: h }, null, 1));
