// usage: node el-shot.cjs <out.png> <hash> <selector> [w=1440] [h=900] [light=on]
const { chromium } = require('playwright');
(async () => {
  const [out, hash, sel, w = '1440', h = '900', light = 'on'] = process.argv.slice(2);
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  if (light === 'off') await page.addInitScript(() => { try { localStorage.setItem('gaia-proto:light', 'off'); } catch {} });
  await page.goto('http://localhost:4173/#' + hash, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(+(process.env.WAIT || 1800));
  const el = page.locator(sel).first();
  await el.scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await el.screenshot({ path: out });
  if (errs.length) console.log(errs.slice(0, 6).join('\n'));
  await browser.close();
})();
