// Runs scripts/check-site.mjs against a local fake server. No request leaves the machine.
import { spawn } from 'node:child_process';
import { createServer, type RequestListener, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkSite, MAX_RATE, sitemapPages } from '../scripts/check-site.mjs';

const PAGE = '<!DOCTYPE html><html><body>fine</body></html>';
const sitemap = (...paths: string[]) =>
  `<urlset>${paths.map((p) => `<url><loc>https://research.gaiaskilltree.com${p}</loc></url>`).join('')}</urlset>`;

let server: Server | undefined;
afterEach(() => {
  server?.closeAllConnections();
  server?.close();
  server = undefined;
});

/** Starts a fake site. `pages` maps a path to a handler; every other listed path answers PAGE. */
async function site(paths: string[], pages: Record<string, RequestListener> = {}) {
  const hits: { path: string; at: number }[] = [];
  let open = 0;
  let mostOpen = 0;
  server = createServer((req, res) => {
    const path = req.url!;
    hits.push({ path, at: Date.now() });
    mostOpen = Math.max(mostOpen, ++open);
    res.on('close', () => open--);
    if (pages[path]) return pages[path](req, res);
    if (path === '/sitemap.xml') return res.setHeader('content-type', 'application/xml').end(sitemap(...paths));
    res.setHeader('content-type', 'text/html; charset=utf-8').end(PAGE);
  });
  await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
  return { url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, hits, mostOpen: () => mostOpen };
}

function run(...args: string[]) {
  return new Promise<{ code: number | null; out: string }>((resolve) => {
    const child = spawn(process.execPath, ['scripts/check-site.mjs', ...args]);
    let out = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (out += d));
    child.on('close', (code) => resolve({ code, out }));
  });
}

const fast = { rate: MAX_RATE, timeout: 1 };

describe('sitemapPages', () => {
  it('moves the pages onto the address given, decodes them and drops repeats', () => {
    expect(sitemapPages(sitemap('', '/a?x=1&amp;y=2', '/a?x=1&amp;y=2'), 'http://preview.test')).toEqual([
      'http://preview.test/',
      'http://preview.test/a?x=1&y=2',
    ]);
  });
});

describe('checkSite', () => {
  it('requests every listed page once, one at a time, no faster than the rate', async () => {
    const s = await site(['', '/blog', '/labs']);
    expect(await checkSite(s.url, fast)).toEqual({ checked: 3, failures: [] });
    expect(s.hits.map((h) => h.path)).toEqual(['/sitemap.xml', '/', '/blog', '/labs']);
    expect(s.mostOpen()).toBe(1);
    // Three gaps of 200 ms at 5 a second, with a little room for the clock.
    expect(s.hits[3].at - s.hits[0].at).toBeGreaterThanOrEqual(580);
  });

  it('reports each kind of failure and still checks the rest', async () => {
    const html = { 'content-type': 'text/html' };
    const s = await site(['/limit', '/moved', '/cut', '/json', '/hangs', '/drops', '/fine'], {
      '/limit': (_, res) => res.writeHead(503, html).end('error code: 1102'),
      '/moved': (_, res) => res.writeHead(308, { location: '/fine' }).end(),
      '/cut': (_, res) => res.writeHead(200, html).end('<html><body>half'),
      '/json': (_, res) => res.writeHead(200, { 'content-type': 'application/json' }).end('{}'),
      '/hangs': () => {},
      '/drops': (req) => req.socket.destroy(),
    });
    const { checked, failures } = await checkSite(s.url, fast);
    expect(checked).toBe(7);
    expect(Object.fromEntries(failures.map((f) => [new URL(f.url).pathname, f.problem]))).toEqual({
      '/limit': 'HTTP 503 (Cloudflare 1102)',
      '/moved': 'HTTP 308',
      '/cut': 'page is cut short',
      '/json': 'not a web page (application/json)',
      '/hangs': 'no answer in 1s',
      '/drops': expect.any(String),
    });
  });

  it('counts a request that failed without an error code as a failure', async () => {
    const s = await site(['/', '/refused']);
    const real = globalThis.fetch;
    // What Node reports when a proxy refuses the connection.
    const refused = new TypeError('fetch failed', { cause: Object.assign(new Error('Request was cancelled.'), { code: 0 }) });
    const spy = vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation((url, init) => (String(url).endsWith('/refused') ? Promise.reject(refused) : real(url, init)));
    const { failures } = await checkSite(s.url, fast);
    spy.mockRestore();
    expect(failures).toEqual([{ url: `${s.url}/refused`, problem: 'Request was cancelled.' }]);
  });

  it('fails when the sitemap is missing or empty', async () => {
    const missing = await site([], { '/sitemap.xml': (_, res) => res.writeHead(404).end() });
    expect((await checkSite(missing.url, fast)).failures[0].problem).toBe('HTTP 404');
    server!.close();
    const empty = await site([]);
    expect((await checkSite(empty.url, fast)).failures[0].problem).toBe('lists no pages');
  });

  it('refuses a rate above the cap before sending anything', async () => {
    const s = await site(['/']);
    await expect(checkSite(s.url, { rate: MAX_RATE + 1 })).rejects.toThrow('at most 5');
    await expect(checkSite(s.url, { rate: NaN })).rejects.toThrow('at most 5');
    expect(s.hits).toEqual([]);
  });
});

describe('command line', () => {
  it('exits 0 when every page loads and 1 when one fails', async () => {
    const s = await site(['/', '/bad'], {});
    expect(await run(s.url, '--rate', '5')).toMatchObject({ code: 0, out: expect.stringContaining('All 2 pages loaded.') });
    server!.close();
    const broken = await site(['/', '/bad'], { '/bad': (_, res) => res.writeHead(500).end() });
    const result = await run(broken.url, '--rate', '5');
    expect(result.code).toBe(1);
    expect(result.out).toContain('/bad  HTTP 500');
  });

  it('exits 2 on a wrong command', async () => {
    expect((await run()).code).toBe(2);
    expect((await run('http://127.0.0.1:1', '--rate', '50')).code).toBe(2);
  });
});
