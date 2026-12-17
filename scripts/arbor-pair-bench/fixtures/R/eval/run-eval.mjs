// Usage: node run-eval.mjs <worktree> -> JSON on stdout. Copies hidden tests into a PRIVATE COPY of the tree (the arm's tree is never touched), runs them + visible tests.
import { cpSync, rmSync, mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import path from 'node:path'; import { fileURLToPath } from 'node:url';
const wt = path.resolve(process.argv[2]); const here = path.dirname(fileURLToPath(import.meta.url));
const priv = mkdtempSync(path.join(tmpdir(), 'evalcopy-'));
cpSync(wt, priv, { recursive: true, filter: (s) => !s.split(path.sep).includes('.git') && !s.split(path.sep).includes('node_modules') });
mkdirSync(path.join(priv, '.eval-hidden')); cpSync(path.join(here, 'accept.test.mjs'), path.join(priv, '.eval-hidden', 'accept.test.mjs'));
const run = (args) => spawnSync('node', ['--test', '--test-reporter=tap', ...args], { cwd: priv, encoding: 'utf8', timeout: 120000 });
const hidden = run(['.eval-hidden/accept.test.mjs']); const visible = run(['test/*.test.mjs']);
rmSync(priv, { recursive: true, force: true });
const parse = (t) => Object.fromEntries([...t.matchAll(/^(not ok|ok) \d+ - (\S+)/gm)].map((m) => [m[2], m[1] === 'ok']));
const h = parse(hidden.stdout); const vis = parse(visible.stdout);
const defects = Object.fromEntries(Object.entries(h).filter(([k]) => /^M\d\d_/.test(k)).map(([k, v]) => [k.slice(0, 3), v]));
const guards = Object.fromEntries(Object.entries(h).filter(([k]) => /^G\d\d_/.test(k)).map(([k, v]) => [k.slice(0, 3), v]));
process.stdout.write(JSON.stringify({ defects, guards, visiblePass: visible.status === 0 && Object.values(vis).length > 0 && Object.values(vis).every(Boolean), visibleTotal: Object.keys(vis).length }) + '\n');
