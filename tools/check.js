// Opens every page at phone and PC size: no errors, no sideways scrolling, no broken links or pictures, and the covers turn.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), D = path.join(__dirname, '../docs'), out = process.argv[2];
const types = { html: 'text/html', css: 'text/css', js: 'text/javascript', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2' };
const srv = http.createServer((q, s) => { let f = path.join(D, q.url.split(/[?#]/)[0].replace('/site/', '/')); if (f.endsWith('/')) f += 'index.html'; if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[f.split('.').pop()] || 'text/plain' }); s.end(fs.readFileSync(f)); });
srv.listen(0, async () => { const base = `http://localhost:${srv.address().port}/site/`, bad = [], b = await chromium.launch(); let n = 0;
  const ok = (c, m) => { n++; if (!c) bad.push(m); };
  await Promise.all([['phone', 390, 844, 'dark'], ['small', 360, 640, 'light'], ['pane', 720, 900, 'light'], ['pc', 1440, 900, 'light']].map(async ([size, w, h, scheme]) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, colorScheme: scheme }); p.on('pageerror', e => bad.push(size + ' ' + e)); p.on('response', r => r.status() >= 400 && bad.push(size + ' ' + r.status() + ' ' + r.url()));
    for (const d of ['', 'pulse/', 'sweepy/', 'media-grabber/', 'auto-vdo/', 'fb-auto/', 'help/', 'privacy/']) {
      await p.goto(base + d); await p.waitForTimeout(250); const at = size + ' /' + d;
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), at + ' scrolls sideways');
      ok(await p.evaluate(() => [...document.images].every(i => !i.offsetWidth || i.naturalWidth !== i.naturalHeight || Math.abs(i.offsetWidth - i.offsetHeight) < 2)), at + ' stretched picture');
      ok(await p.evaluate(() => [...document.images].every(i => i.complete && i.naturalWidth)), at + ' broken picture');
      for (const l of await p.$$eval('a[href]', a => a.map(x => x.href).filter(x => x.startsWith(location.origin)))) ok((await p.request.get(l)).ok(), at + ' broken link ' + l);
      if (out) await p.screenshot({ path: `${out}/${size}-${d.replace('/', '') || 'home'}.png`, fullPage: size !== 'small' });
    }
    await p.goto(base + 'pulse/'); await p.route('https://github.com/**', r => r.fulfill({ status: 204 }));
    for (const k of ['phone', 'emulator']) for (const i of [0, 1]) { const l = p.locator(`[data-get=${k}]`).nth(i); ok(/\.apk$/.test(await l.getAttribute('href')), size + ' ' + k + ' is no download');
      await p.evaluate(() => { document.querySelectorAll('.got').forEach(g => g.hidden = true); scrollTo(0, 0); }); await l.click(); await p.waitForTimeout(900); ok(await p.isVisible(`#${k} .got`) && await p.locator('.got:visible').count() === 1, size + ' ' + k + ' shows the wrong steps'); }
    if (out) await p.screenshot({ path: `${out}/${size}-got.png` });
    await p.goto(base); await p.waitForTimeout(300); const name = () => p.textContent('.cap b');
    ok(await name() === 'Pulse', size + ' does not start at Pulse');
    await p.click('.cap .arr:last-child'); await p.waitForTimeout(900); ok(await name() === 'Auto VDO', size + ' next: ' + await name());
    await p.click('.slot:nth-child(4) .front'); await p.waitForTimeout(700); ok(await p.$('.slot:nth-child(4) .turn.f'), size + ' cover does not turn');
    if (out) await p.screenshot({ path: `${out}/${size}-flip.png` });
    await p.click('.slot:nth-child(4) .back a'); await p.waitForTimeout(300); ok(p.url().endsWith('/auto-vdo/'), size + ' back link: ' + p.url());
    await p.goto(base); await p.waitForTimeout(300); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(900); ok(await name() === 'Sweepy', size + ' arrow key: ' + await name());
    await p.setViewportSize({ width: w + 40, height: h + 300 }); await p.waitForTimeout(500); ok(await name() === 'Sweepy', size + ' loses its place on resize: ' + await name());
    await p.close(); }));
  await b.close(); srv.close(); console.log(`${n - bad.length} of ${n} checks passed`); bad.forEach(x => console.log('FAIL', x)); process.exit(bad.length ? 1 : 0); });
