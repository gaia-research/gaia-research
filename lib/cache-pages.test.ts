// Runs scripts/cache-pages.mjs on made-up build folders.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, expect, it } from 'vitest';
import { scripts } from '../package.json';

let build = '';
afterEach(() => rmSync(build, { recursive: true, force: true }));

function write(path: string, value: object) {
  mkdirSync(dirname(join(build, path)), { recursive: true });
  writeFileSync(join(build, path), JSON.stringify(value));
}

/** Makes a build whose sitemap lists `listed` and whose cache holds `prerendered`, then runs the script. */
function run(listed: string[] | null, prerendered: string[], extra: () => void = () => {}) {
  build = mkdtempSync(join(tmpdir(), 'cache-pages-'));
  mkdirSync(join(build, 'cache/id1'), { recursive: true });
  for (const page of prerendered) write(`cache/id1/${page}.cache`, { type: 'app', html: '<html></html>' });
  if (listed) {
    const urls = listed.map((p) => `<url><loc>https://research.gaiaskilltree.com${p}</loc></url>`).join('');
    write('cache/id1/sitemap.xml.cache', { type: 'route', body: `<urlset>${urls}</urlset>` });
  }
  extra();
  const { status, stdout, stderr } = spawnSync(process.execPath, ['scripts/cache-pages.mjs', build], { encoding: 'utf8' });
  return { status, out: stdout + stderr };
}

it('copies the pages and passes when every listed page has a copy', () => {
  const { status, out } = run(['', '/blog', '/blog/a'], ['index', 'blog', 'blog/a', 'labs/unlisted']);
  expect(out).toContain('all 3 in the sitemap');
  expect(status).toBe(0);
  expect(existsSync(join(build, 'assets/cdn-cgi/_next_cache/id1/blog/a.cache'))).toBe(true);
});

it('fails and names each page without a copy', () => {
  const { status, out } = run(['', '/blog', '/blog/a', '/labs'], ['blog', 'labs']);
  expect(status).toBe(1);
  expect(out).toContain('2 of 4 pages');
  expect(out).toContain('\n  /\n  /blog/a\n');
  expect(out).not.toContain('  /labs\n');
});

it('finds the copies that Next.js stores under their route', () => {
  const route = (kind: string, page: string) => `route-cache/${kind}/${'0a'.repeat(32)}/$/${page}`;
  const sitemapToo = () => {
    const body = '<loc>https://research.gaiaskilltree.com</loc><loc>https://research.gaiaskilltree.com/blog/a</loc>';
    write(`cache/id1/${route('APP_ROUTE', 'sitemap.xml')}.cache`, { type: 'route', body });
  };
  expect(run(null, [route('APP_PAGE', 'index'), route('APP_PAGE', 'blog/a')], sitemapToo).out).toContain('all 2 in the sitemap');
  rmSync(build, { recursive: true });
  const { status, out } = run(null, [route('APP_PAGE', 'index')], sitemapToo);
  expect(status).toBe(1);
  expect(out).toContain('\n  /blog/a\n');
});

it('fails when a leftover build holds the missing page', () => {
  const leftover = () => write('assets/cdn-cgi/_next_cache/id0/blog.cache', { type: 'app' });
  const { status, out } = run(['/blog'], [], leftover);
  expect(status).toBe(1);
  expect(out).toContain('found 2');
});

it('fails when there is nothing to check against', () => {
  expect(run(null, ['index']).out).toContain('No sitemap');
  rmSync(build, { recursive: true });
  const empty = run([], ['index']);
  expect(empty.out).toContain('lists no pages');
  expect(empty.status).toBe(1);
  rmSync(join(build, 'cache'), { recursive: true });
  const none = spawnSync(process.execPath, ['scripts/cache-pages.mjs', build], { encoding: 'utf8' });
  expect(none.stderr).toContain('No prerendered pages');
  expect(none.status).toBe(1);
});

it('runs in every script that serves or publishes the Worker', () => {
  expect(scripts.build).toMatch(/^opennextjs-cloudflare build .*&& node scripts\/cache-pages\.mjs$/);
  const release = Object.entries(scripts).filter(([, command]) => /(opennextjs-cloudflare|wrangler) (preview|dev|deploy|upload|versions)/.test(command));
  expect(release.map(([name]) => name)).toEqual(['preview', 'deploy', 'upload']);
  for (const [name, command] of release) expect(command, name).toMatch(/^npm run build && /);
});
