// Evidence captures for the design submission (screens/). Needs the prototype
// server on http://localhost:4173 and Playwright.
//   node evidence.cjs <desktop-a | desktop-b | desktop-c | phone | identity> <outdir>
const { chromium } = require('playwright');
const fs = require('fs');
const [,, GROUP, OUT] = process.argv;
fs.mkdirSync(OUT, { recursive: true });
const BASE = 'http://localhost:4173/#';
const SAMPLE = fs.readFileSync(require('path').resolve(__dirname, '../../../../content/reports/orchestration-guide/guide.md'), 'utf8');
const errs = [];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async (hash, { w = 1440, h = 900, phone = false, off = false, wait = 1500 } = {}) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: phone, hasTouch: phone });
    const p = await c.newPage();
    if (off) await p.addInitScript(() => { try { localStorage.setItem('gaia-proto:light', 'off'); } catch {} });
    p.on('pageerror', e => errs.push(hash + ': ' + e.message));
    await p.goto(BASE + hash, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForFunction(() => !document.querySelector('#main[aria-busy]'), { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(wait);
    return p;
  };
  const imgs = (p) => p.evaluate(async () => { const v = [...document.images].filter(i => { const r = i.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }); await Promise.all(v.map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 4000); }))); });
  const snap = async (p, name) => { await imgs(p); await p.waitForTimeout(200); await p.screenshot({ path: `${OUT}/${name}.png` }); };
  const to = async (p, sel, off = 92) => { await p.evaluate(([s, o]) => { const e = document.querySelector(s); window.scrollTo({ top: e.getBoundingClientRect().top + scrollY - o, behavior: 'instant' }); }, [sel, off]); await p.waitForTimeout(900); };
  const el = async (p, sel, name, pad = 20) => { const l = p.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await p.waitForTimeout(500); await imgs(p);
    const r = await l.evaluate(e => { const q = e.getBoundingClientRect(); return { x: q.x + scrollX, y: q.y + scrollY, width: q.width, height: q.height }; });
    const W = await p.evaluate(() => document.documentElement.clientWidth); const x = Math.max(0, r.x - pad), y = Math.max(0, r.y - pad);
    await p.screenshot({ path: `${OUT}/${name}.png`, fullPage: true, clip: { x, y, width: Math.min(W - x, r.width + 2 * pad), height: r.height + 2 * pad } }); };
  const weigh = async (p) => { await p.fill('#cdl-text', SAMPLE); await p.click('[data-el="analyze"]'); await p.waitForTimeout(1200); };
  const fuse = async (p) => { const item = n => `.isc-item-btn:has(.isc-name:text-is("${n}"))`, node = n => `.isc-node:has(.isc-name:text-is("${n}"))`;
    await p.locator(item('/prompt')).click(); await p.waitForTimeout(200); await p.locator(item('/code')).click(); await p.waitForTimeout(200);
    const at = async s => { const r = await p.locator(s).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
    const [a, c] = await at(node('/code')), [x, y] = await at(node('/prompt'));
    await p.mouse.move(a, c); await p.mouse.down(); await p.mouse.move((a + x) / 2, (c + y) / 2, { steps: 5 }); await p.mouse.move(x + 14, y + 8, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(1500);
    await p.locator(item('/web')).click(); await p.locator(item('/data')).click(); await p.waitForTimeout(500); };

  const G = {
    async 'desktop-a'() {
      let p = await open('home', { wait: 3600 }); await snap(p, '01-home'); 
      for (const [s, n] of [['#ledger', '03-home-ledger'], ['#labs', '04-home-labs'], ['#field-manual', '05-home-field-manuals'], ['#system', '06-home-three-names'], ['#skill-heaven-hell', '07-home-skill-heaven'], ['#skill-tree', '08-home-skill-tree']]) { await to(p, s); await snap(p, n); } await p.context().close();
      p = await open('home', { off: true, wait: 3600 }); await snap(p, '02-home-working-layer-off'); await p.context().close();
      p = await open('about'); await snap(p, '09-about'); await to(p, '#people'); await snap(p, '10-about-people'); await p.context().close();
      p = await open('research'); await snap(p, '11-research-ledger'); await p.context().close();
    },
    async 'desktop-b'() {
      let p = await open('research-hh-benchmark-claims', { wait: 2200 }); await snap(p, '12-claim-index'); await to(p, '.lg-ledger'); await snap(p, '13-claim-index-tethers'); await p.context().close();
      p = await open('research-nova-skill-evaluations'); await snap(p, '14-nova-bench-log'); await p.context().close();
      p = await open('research-ci-churn'); await snap(p, '15-report'); await p.context().close();
      p = await open('research-orchestration-guide', { wait: 2200 }); await snap(p, '16-orchestration-guide'); await p.context().close();
      p = await open('research-agent-playbook', { wait: 2600 }); await snap(p, '17-agent-playbook'); await p.context().close();
      p = await open('blog'); await snap(p, '18-blog'); await p.context().close();
      p = await open('blog-the-right-to-ship', { wait: 2200 }); await snap(p, '19-post'); await to(p, 'a.cites-ledger', 380); await snap(p, '20-post-tether'); await p.context().close();
    },
    async 'desktop-c'() {
      let p = await open('labs'); await snap(p, '21-labs'); await p.context().close();
      p = await open('labs-context-diet'); await weigh(p); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300); await snap(p, '22-context-diet-result'); await p.context().close();
      p = await open('labs-infinite-skill-craft'); await fuse(p); await snap(p, '23-infinite-skill-craft'); await p.context().close();
      p = await open('labs-supabase'); await snap(p, '24-supabase-hub'); await p.context().close();
      p = await open('mcp'); await snap(p, '25-mcp'); await p.context().close();
      p = await open('research-context-compaction-phase-2', { wait: 2600 }); await snap(p, '26-compaction-report'); await p.context().close();
      p = await open('system'); await snap(p, '27-specimen'); await p.context().close();
      p = await open('no-such-page'); await snap(p, '28-not-found'); await p.context().close();
    },
    async phone() {
      const P = { w: 390, h: 844, phone: true };
      let p = await open('home', { ...P, wait: 3200 }); await snap(p, '01-home');
      for (const [s, n] of [['#ledger', '02-home-ledger'], ['#system', '03-home-three-names'], ['.take-root-art', '04-home-skill-tree']]) { await to(p, s, s === '.take-root-art' ? 130 : 62); await snap(p, n); }
      await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await p.tap('.nav-menu summary'); await p.waitForTimeout(400); await snap(p, '05-menu'); await p.context().close();
      for (const [h, n] of [['about', '06-about'], ['research', '07-research-ledger'], ['research-nova-skill-evaluations', '09-nova-bench-log'], ['research-ci-churn', '10-report'], ['research-orchestration-guide', '11-orchestration-guide'], ['blog', '12-blog'], ['blog-the-right-to-ship', '13-post'], ['labs', '14-labs'], ['mcp', '17-mcp']]) { p = await open(h, { ...P, wait: 1900 }); await snap(p, n); await p.context().close(); }
      p = await open('research-hh-benchmark-claims', { ...P, wait: 2200 }); await to(p, '.lg-rows', 70); await snap(p, '08-claim-index-tethers'); await p.context().close();
      p = await open('labs-context-diet', P); await weigh(p); await snap(p, '15-context-diet-result'); await p.context().close();
      p = await open('labs-infinite-skill-craft', P); await fuse(p).catch(e => errs.push('phone fuse ' + e.message.split('\n')[0])); await snap(p, '16-infinite-skill-craft'); await p.context().close();
    },
    async identity() {
      let p = await open('home', { wait: 4200 }); await snap(p, 'milim-hero');
      await p.mouse.move(700, 500); await p.mouse.wheel(0, 1500); await p.waitForTimeout(140);
      for (let i = 0; i < 8; i++) { const mid = await p.evaluate(() => { const r = document.querySelector('.milim-fly-clone')?.getBoundingClientRect(); return !!r && r.width > 90 && r.width < 330; }); if (mid) break; await p.waitForTimeout(60); }
      await p.screenshot({ path: `${OUT}/milim-handoff.png` });
      await p.waitForTimeout(2600); await p.waitForFunction(() => { const e = document.querySelector('.gaia-web-pet__bubble'); return e && !e.hidden; }, { timeout: 20000 }).catch(() => errs.push('no bubble')); await p.waitForTimeout(500);
      await p.screenshot({ path: `${OUT}/milim-companion.png`, clip: { x: 960, y: 480, width: 480, height: 420 } });
      await to(p, '#skill-tree'); await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/milim-tree.png`, clip: { x: 760, y: 340, width: 680, height: 560 } }); await p.context().close();
      p = await open('home', { off: true, wait: 4200 }); await snap(p, 'milim-hero-work-off'); await p.context().close();
      p = await open('labs-context-diet', { wait: 2200 }); await p.screenshot({ path: `${OUT}/milim-companion-docked.png`, clip: { x: 960, y: 560, width: 480, height: 340 } }); await p.context().close();
      p = await open('blog', { w: 390, h: 844, phone: true, wait: 2200 }); await p.evaluate(() => window.scrollTo({ top: 420 })); await p.waitForTimeout(700); await snap(p, 'milim-companion-phone');
      await p.tap('.gaia-web-pet__mini'); await p.waitForTimeout(500); await p.waitForFunction(() => { const e = document.querySelector('.gaia-web-pet__bubble'); return e && !e.hidden; }, { timeout: 20000 }).catch(() => errs.push('no phone bubble')); await p.waitForTimeout(400); await snap(p, 'milim-companion-phone-out'); await p.context().close();
      p = await open('about'); await el(p, '.person[data-who="milim"]', 'milim-about'); await el(p, '.person[data-who="nova"]', 'nova-about'); await p.context().close();
      p = await open('blog-the-right-to-ship', { wait: 2200 }); await el(p, '.blog-post-head', 'nova-byline-post'); await el(p, '.read-signed', 'nova-signature'); await p.context().close();
      p = await open('research-nova-skill-evaluations'); await el(p, '.nova-mast', 'nova-bench-log'); await p.context().close();
      p = await open('research'); await el(p, '.rx-pin', 'nova-ledger-note'); await p.context().close();
    },
  };
  await G[GROUP]();
  console.log(GROUP, 'done', fs.readdirSync(OUT).length, 'files; errors:', errs.length ? errs.join(' | ') : 'none');
  await b.close();
})();
