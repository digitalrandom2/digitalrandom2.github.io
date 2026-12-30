// Opens every page at phone and PC size, first without an answer from AdHub and then with several answers: no errors, no sideways scrolling, no broken links or pictures, and the covers turn.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), D = path.join(__dirname, '../docs'), out = process.argv[2];
const types = { html: 'text/html', css: 'text/css', js: 'text/javascript', webp: 'image/webp', png: 'image/png', woff2: 'font/woff2' };
const srv = http.createServer((q, s) => { let f = path.join(D, q.url.split(/[?#]/)[0].replace('/site/', '/')); if (f.endsWith('/')) f += 'index.html'; if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'content-type': types[f.split('.').pop()] || 'text/plain' }); s.end(fs.readFileSync(f)); });
srv.listen(0, async () => { const base = `http://localhost:${srv.address().port}/site/`, bad = [], b = await chromium.launch(); let n = 0;
  const API = 'https://adhub.digitalrandom.workers.dev/**', cors = { 'access-control-allow-origin': '*' }, sha = 'ab'.repeat(32);
  /** A page for which AdHub gives this answer. Nothing here reaches the real service. */
  const visit = async (p, site) => { await p.unroute(API); await p.route(API, r => r.request().url().includes('/v1/assets/') ? r.fulfill({ headers: cors, contentType: 'image/png', body: fs.readFileSync(path.join(D, 'assets/icon.png')) }) : site ? r.fulfill({ headers: cors, json: { schema: 1, apps: {}, mark: 'Ad', ads: [], ...site } }) : r.fulfill({ status: 503, headers: cors, body: '' })); };
  const ok = (c, m) => { n++; if (!c) bad.push(m); };
  await Promise.all([['phone', 390, 844, 'dark'], ['small', 360, 640, 'light'], ['pane', 720, 900, 'light'], ['pc', 1440, 900, 'light']].map(async ([size, w, h, scheme]) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, colorScheme: scheme }); p.on('pageerror', e => bad.push(size + ' ' + e)); p.on('response', r => r.status() >= 400 && !r.url().startsWith(API.slice(0, -2)) && bad.push(size + ' ' + r.status() + ' ' + r.url()));
    await visit(p, null);
    for (const d of ['', 'pulse/', 'sweepy/', 'media-grabber/', 'auto-vdo/', 'fb-auto/', 'help/', 'privacy/']) {
      await p.goto(base + d); await p.waitForTimeout(250); const at = size + ' /' + d;
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), at + ' scrolls sideways');
      ok(await p.evaluate(() => [...document.images].every(i => !i.offsetWidth || i.naturalWidth !== i.naturalHeight || Math.abs(i.offsetWidth - i.offsetHeight) < 2)), at + ' stretched picture');
      ok(await p.evaluate(() => [...document.images].every(i => i.complete && i.naturalWidth)), at + ' broken picture');
      for (const l of await p.$$eval('a[href]', a => a.filter(x => !x.hidden && !x.closest('[hidden]')).map(x => x.href).filter(x => x.startsWith(location.origin)))) ok((await p.request.get(l)).ok(), at + ' broken link ' + l);
      if (out) await p.screenshot({ path: `${out}/${size}-${d.replace('/', '') || 'home'}.png`, fullPage: size !== 'small' });
    }
    await p.goto(base + 'pulse/'); await p.route('https://github.com/**', r => r.fulfill({ status: 204 }));
    for (const k of ['phone', 'emulator']) for (const i of [0, 1]) { const l = p.locator(`[data-get=${k}]`).nth(i); ok(/\.apk$/.test(await l.getAttribute('href')), size + ' ' + k + ' is no download');
      await p.evaluate(() => { document.querySelectorAll('.got').forEach(g => g.hidden = true); scrollTo(0, 0); }); await l.click(); await p.waitForTimeout(900); ok(await p.isVisible(`#${k} .got`) && await p.locator('.got:visible').count() === 1, size + ' ' + k + ' shows the wrong steps'); }
    await p.click('#emulator summary'); ok(/\/v[\d.]+\/ldplayer-setup\.cmd$/.test(await p.getAttribute('#emulator details a:visible', 'href')) && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), size + ' setup file for LDPlayer');
    if (out) await p.screenshot({ path: `${out}/${size}-got.png` });
    await p.goto(base); await p.waitForTimeout(300); const name = () => p.textContent('.cap b');
    ok(await name() === 'Pulse', size + ' does not start at Pulse');
    await p.click('.cap .arr:last-child'); await p.waitForTimeout(900); ok(await name() === 'Auto VDO', size + ' next: ' + await name());
    await p.click('.slot:nth-child(4) .front'); await p.waitForTimeout(700); ok(await p.$('.slot:nth-child(4) .turn.f'), size + ' cover does not turn');
    if (out) await p.screenshot({ path: `${out}/${size}-flip.png` });
    await p.click('.slot:nth-child(4) .back a'); await p.waitForTimeout(300); ok(p.url().endsWith('/auto-vdo/'), size + ' back link: ' + p.url());
    await p.goto(base); await p.waitForTimeout(300); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(900); ok(await name() === 'Sweepy', size + ' arrow key: ' + await name());
    await p.setViewportSize({ width: w + 40, height: h + 300 }); await p.waitForTimeout(500); ok(await name() === 'Sweepy', size + ' loses its place on resize: ' + await name());
    // What the owner sets in AdHub
    const see = async (d, site) => { await visit(p, site); await p.goto(base + d); await p.waitForFunction(() => !document.documentElement.classList.contains('wait')); await p.waitForTimeout(200); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${size} /${d} scrolls sideways with settings`); return p.innerText('body'); }, shot = n => out && p.screenshot({ path: `${out}/${size}-set-${n}.png`, fullPage: true });
    const names = () => p.$$eval('.slot', l => l.map(x => x.dataset.name).join()), HIDE = { show: false }, SOON = { show: true, closed: false, file: null };
    let t = await see('', { apps: { 'dr-pulse': HIDE } }); ok(!/Pulse/.test(t) && await names() === 'Media Grabber,Sweepy,Auto VDO,FB Auto', size + ' hidden Pulse still shows at home'); await p.click('.cap .arr:last-child'); await p.waitForTimeout(700); ok(await name() === 'Sweepy', size + ' covers without Pulse: ' + await name()); await shot('hidden');
    for (const d of ['help/', 'privacy/', 'sweepy/']) ok(!/Pulse/.test(await see(d, { apps: { 'dr-pulse': HIDE } })), `${size} /${d} still names hidden Pulse`);
    await see('privacy/', null); ok(await p.$$eval('.app', l => l.map(x => x.id + x.querySelectorAll('dt').length).join()) === 'media-grabber5,sweepy5,pulse5,auto-vdo5,fb-auto5', size + ' privacy does not cover every app'); await shot('privacy-all');
    t = await see('privacy/', { apps: { 'auto-vdo': HIDE, 'fb-auto': HIDE } }); ok(!/Auto VDO|FB Auto/.test(t) && await p.locator('.app').count() === 3, size + ' privacy names hidden apps');
    await see('media-grabber/', { apps: { 'media-grabber': { show: true, closed: false, file: { version: '1', url: 'https://github.com/x/y/releases/download/z/M.exe', privacy: null } } } }); ok(await p.locator('[data-privacy]:visible').count() === 1 && /\/privacy\/#media-grabber$/.test(await p.$eval('[data-privacy]', a => a.href)), size + ' Media Grabber has no privacy link');
    t = await see('help/', { apps: { 'dr-pulse': SOON } }); ok(/None right now/.test(t), size + ' help without downloads');
    t = await see('pulse/', { apps: { 'dr-pulse': HIDE } }); ok(/not here now/.test(t) && !await p.$('[data-get]'), size + ' hidden page still offers Pulse'); await shot('gone');
    t = await see('pulse/', { apps: { 'dr-pulse': { ...SOON, closed: true } } }); ok(/Download is closed/.test(t) && await p.locator('[data-get]:visible').count() === 0 && !/SHA-256/.test(t), size + ' closed download'); await shot('closed');
    t = await see('', { apps: { 'dr-pulse': { ...SOON, closed: true } } }); ok(!/ready to install/.test(t), size + ' home praises a closed download');
    const file = { version: '0.9.06', url: 'https://github.com/x/y/releases/download/z/Sweepy.exe', bytes: 73e6, sha256: sha, privacy: 'https://example.com/p' }, sweepy = { apps: { 'sweepy-cleaner': { show: true, closed: false, file } } };
    t = await see('sweepy/', sweepy); ok(/Version 0\.9\.06 · 73\.0 MB/.test(t) && t.includes(sha) && !/Coming soon/.test(await p.innerText('.album')), size + ' new Sweepy file: ' + t.slice(0, 300)); ok(await p.locator('[data-get]:visible').count() === 2 && await p.$$eval('[data-get]', (l, u) => l.every(a => a.href === u), file.url), size + ' new download link'); ok(await p.getAttribute('[data-privacy]', 'href') === file.privacy, size + ' privacy link'); await shot('file');
    await see('', sweepy); ok(await p.locator('li[data-ref=sweepy] .tag:visible').innerText() === 'Get', size + ' tag of Sweepy'); await see('help/', sweepy); ok(await p.locator('.can span:visible').allInnerTexts().then(x => x.join() === 'Sweepy,Pulse'), size + ' help list');
    t = await see('sweepy/', { apps: { 'sweepy-cleaner': { show: true, closed: false, file: { version: '9', url: 'javascript:alert(1)' } } } }); ok(/Coming soon/.test(t), size + ' accepts a bad link');
    const all = ['dr-pulse', 'sweepy-cleaner', 'media-grabber', 'auto-vdo', 'fb-auto'], only = n => Object.fromEntries(all.filter(x => x !== n).map(x => [x, HIDE]));
    await see('', { apps: only('fb-auto') }); ok(await name() === 'FB Auto' && !/For Windows/.test(await p.innerText('main')), size + ' one app'); t = await see('', { apps: only('') }); ok(/no apps to show/.test(t) && !await p.$('.play'), size + ' no apps'); await shot('none');
    const a = { image: sha, still: 'cd'.repeat(32), width: 640, height: 100, alt: 'Cafe <b>', cta: '', click_url: 'https://cafe.example/', weight: 1, priority: 5 };
    for (const d of ['', 'sweepy/']) { await see(d, { mark: 'Sponsor', ads: [a, { ...a, click_url: 'https://low.example/', priority: 0 }] }); const l = p.locator('.ad:visible a'); ok(await l.count() === 1 && await l.getAttribute('href') === a.click_url && /noopener/.test(await l.getAttribute('rel')) && /Sponsor/.test(await p.innerText('.ad')), `${size} /${d} ad`); await shot('ad-' + (d ? 'app' : 'home')); }
    await see('', { ads: [{ ...a, click_url: 'http://x.example/' }] }); ok(await p.locator('.ad:visible').count() === 0, size + ' shows a bad ad'); await see('help/', { ads: [a] }); ok(!await p.$('.ad'), size + ' ad on the help page');
    await p.close(); }));
  { const p = await b.newPage(); await p.route(API, () => {}); const t = Date.now(); await p.goto(base + 'pulse/', { waitUntil: 'commit' }); await p.waitForSelector('[data-get]:visible', { timeout: 6000 }).then(() => ok(Date.now() - t < 5000, 'slow service'), () => ok(false, 'a silent service hides the page')); await p.close(); }
  await b.close(); srv.close(); console.log(`${n - bad.length} of ${n} checks passed`); bad.forEach(x => console.log('FAIL', x)); process.exit(bad.length ? 1 : 0); });
