// usage: node proto-shot.cjs <outdir> <label> <hash> [w=1440] [h=900] [full=1] [light=on]
const { chromium } = require('playwright');
(async () => {
  const [out, label, hash, w = '1440', h = '900', full = '1', light = 'on'] = process.argv.slice(2);
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, reducedMotion: process.env.RM ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('requestfailed', r => errs.push('reqfail: ' + r.url() + ' ' + (r.failure()?.errorText || '')));
  page.on('response', r => { if (r.status() >= 400) errs.push('http ' + r.status() + ' ' + r.url()); });
  if (light === 'off') await page.addInitScript(() => { try { localStorage.setItem('gaia-proto:light', 'off'); } catch {} });
  await page.goto('http://localhost:4173/#' + hash, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(+(process.env.WAIT || 2600));
  await page.screenshot({ path: `${out}/${label}-fold.png` });
  if (full === '1') {
    const H = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += Math.floor(+h * 0.8)) { await page.evaluate(yy => window.scrollTo(0, yy), y); await page.waitForTimeout(160); }
    await page.evaluate(async () => { await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 6000); }))); });
    await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(700);
    await page.screenshot({ path: `${out}/${label}-full.png`, fullPage: true });
    const ovf = await page.evaluate(() => { const W = document.documentElement.clientWidth; const bad = []; for (const el of document.querySelectorAll('body *')) { const r = el.getBoundingClientRect(); if (r.width > 0 && (r.right > W + 1 || r.left < -1) && getComputedStyle(el).position !== 'fixed' && !el.closest('.table-scroll,.table-scroll-container,.report-table-wrap,.claim-table-wrap,pre,.code-block,.katex-display,.blog-figure-chart,.gaia-web-pet,.cmd,[data-ovf-ok]')) { bad.push(`${el.tagName}.${(el.className||'').toString().slice(0,40)} L${Math.round(r.left)} R${Math.round(r.right)}`); if (bad.length > 8) break; } } return { W, sw: document.documentElement.scrollWidth, H: document.documentElement.scrollHeight, bad }; });
    console.log(label, JSON.stringify(ovf));
  }
  console.log(label, 'errors:', errs.length ? errs.slice(0, 12).join('\n  ') : 'none');
  await browser.close();
})();
