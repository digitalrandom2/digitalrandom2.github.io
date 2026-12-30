// node build.js          makes the website in docs/ (one folder for each app, relative links, no dependencies)
// node build.js preview  makes preview.html, the same pages in one file, for a private look before going public
const fs = require('fs'), path = require('path'), R = (...p) => path.join(__dirname, ...p);
const apps = require('./src/apps'), one = process.argv[2] === 'preview';
const mime = { webp: 'image/webp', png: 'image/png', woff2: 'font/woff2' };
const data = f => `data:${mime[f.split('.').pop()]};base64,${fs.readFileSync(R('assets', f)).toString('base64')}`;
let up = ''; // '../' on pages inside a folder
const link = id => one ? '#' + (id || 'home') : id ? `${up}${id}/` : up || './';
const img = f => one ? `{{${f}}}` : `${up}assets/${f}`;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const cover = (a, x = '') => `<img src="${img(`cover-${a.id}.webp`)}" alt="" width="840" height="840"${x}>`;
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = { home: svg('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'), help: svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1.9-1.1 1.8M12 16.8v.1"/>'), lock: svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'), get: svg('<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>'), l: svg('<path d="M15 5l-7 7 7 7"/>'), r: svg('<path d="M9 5l7 7-7 7"/>') };
const state = a => a.status === 'ready' ? `${a.on} · Version ${a.version}` : `${a.on} · Coming soon`;
// An app that is hidden in AdHub takes everything marked with its data-ref off the page. data-when parts depend on whether it has a download now. See src/site.js.
const ref = a => ` data-ref="${a.id}"`, when = (a, ready) => ` data-when="${a.id}:${ready ? 'ready' : 'soon'}"${(a.status === 'ready') === ready ? '' : ' hidden'}`;
const tags = a => `<span class="tag y"${when(a, true)}>Get</span><span class="tag"${when(a, false)}>Soon</span>`;
const ad = '<aside class="ad" aria-label="Advertisement" hidden></aside>';
// Steps for an app that gets its first file in AdHub before its own steps are written here.
const plain = a => [{ id: 'install', button: 'Download', title: `${a.on} download`, text: `For ${a.on === 'Windows' ? 'a Windows PC' : 'an Android phone or tablet'}.`, steps: a.on === 'Windows'
  ? [['Open the downloaded file', 'If it is a ZIP file, right-click it and choose Extract All first.'], ['Read what Windows says', 'Windows can warn about apps from outside the Microsoft Store. Go on only if you downloaded the file from this site.'], [`Start ${a.name}`, 'Follow the steps on your screen.']]
  : [['Open the downloaded file', 'If Android asks, allow your browser to install apps.'], ['Read what Android says', 'Android can warn about apps from outside Google Play. Go on only if you downloaded the file from this site.'], [`Open ${a.name}`, 'Follow the steps on your screen.']] }];
const row = a => `<li class="song"${ref(a)}><a href="${link(a.id)}">${cover(a)}<span><b>${a.name}</b><small>${a.line}</small></span><span>${tags(a)}</span></a></li>`;
const ready = apps.find(a => a.status === 'ready');

const home = () => `<div class="stage"><h1>Apps by Digital Random</h1>
<div class="flow" role="group" aria-label="All apps. Use the left and right arrow keys.">${apps.map(a => `<div class="slot"${ref(a)} data-name="${a.name}" data-line="${esc(a.line)}" data-href="${link(a.id)}" data-c="${a.color}" data-d="${a.deep}" data-state="${state(a)}"${a.status === 'ready' ? ' data-ready="1"' : ''}><div class="cd"><div class="turn"><button class="face front" aria-expanded="false" aria-label="${a.name}: turn the cover over">${cover(a)}</button>
<div class="face back"><b>${a.name}</b><ol>${a.tracks.slice(0, 4).map(t => `<li>${t[0]}</li>`).join('')}</ol><a href="${link(a.id)}">Open ${a.name}</a></div></div><div class="ref">${cover(a)}</div></div></div>`).join('')}</div>
<div class="cap"><div aria-live="polite"><b>${ready.name}</b><p>${ready.line}</p></div><div class="row"><button class="arr" aria-label="Previous app">${I.l}</button><a class="btn" href="${link(ready.id)}">Get ${ready.name}</a><button class="arr" aria-label="Next app">${I.r}</button></div></div></div>
<div class="in"><section class="s lists">${['Android', 'Windows'].map(o => `<div><h2 style="padding-bottom:14px">For ${o}</h2><ul>${apps.filter(a => a.on === o).sort((a, b) => (b.status === 'ready') - (a.status === 'ready')).map(row).join('')}</ul></div>`).join('')}</section>
<section class="s"${ref(apps.find(a => a.id === 'pulse'))}><div class="feat"${when(apps.find(a => a.id === 'pulse'), true)}><div><h2>Pulse is ready to install</h2><p>${apps.find(a => a.id === 'pulse').about}</p><a class="btn" href="${link('pulse')}">Get Pulse</a></div>
<div class="scene" role="img" aria-label="The Pulse screen with a fixed location in Chicago"><div class="phone" aria-hidden="true"><div class="scr"><div class="on">●&nbsp; Online</div><div class="pad"><b>Digital Random | Pulse</b><div class="k"><em>● &nbsp;Fixed mock location</em><strong>Chicago · United States</strong><i>MOCK GPS</i>41.878100, −87.629800</div><div class="pb">Refresh location</div></div></div></div></div></div></section>
<section class="s"><h2>Before you install</h2><div class="three"><div${ref(apps.find(a => a.id === 'pulse'))}><h3>Pulse is free</h3><p>You do not pay, and you do not need an account.</p></div><div><h3>Expect a warning</h3><p>The apps are not in Google Play or the Microsoft Store, so your device may ask if you are sure.</p></div><div><h3>Use the links on this site</h3><p>Copies from other places may have been changed. Each app page shows where its file comes from.</p></div></div></section>${ad}</div>`;

const app = a => { const kinds = a.kinds || plain(a), Y = when(a, true), N = when(a, false); return `<div class="in" data-app="${a.id}"><div class="album">${cover(a)}<div><h1>${a.name}</h1><p class="by">Digital Random</p><p class="meta">${a.on}<span${Y}> · Version <span data-version>${a.version || ''}</span>${a.status === 'ready' ? ' · Free' : ''}<span data-size></span></span></p><p class="a">${a.about}</p>
<div class="row"${Y}>${kinds.map(k => `<a class="btn" data-get="${k.id}" href="${k.get || a.get || '#'}">${I.get}${k.button}</a>`).join('')}</div><div class="row"${N}><span class="tag" data-soon>Coming soon</span><span class="later" data-later>You cannot download it yet.</span></div></div></div>
${a.warn ? `<div class="warn"><h2>${a.warn[0]}</h2><p>${a.warn[1]}</p></div>` : ''}
<section class="s"><h2>What it does</h2><ol class="tr">${a.tracks.map(t => `<li><h3>${t[0]}</h3><p>${t[1]}</p></li>`).join('')}</ol></section>
${a.shot ? `<section class="s"><h2>On your screen</h2><figure><img class="shot" src="${img(a.shot[0])}" alt="${esc(a.shot[1])}" width="1440" height="860"><figcaption>${a.shot[1]}. The finished version may look different.</figcaption></figure></section>` : ''}
<section class="s"${Y}><h2>${a.kinds ? 'Choose your device' : 'Install it'}</h2>${a.same ? `<p class="same">${a.same}</p>` : ''}<div class="lists kinds">${kinds.map(k => `<article id="${k.id}"><h3>${k.title}</h3><p>${k.text}</p><a class="btn" data-get="${k.id}" href="${k.get || a.get || '#'}">${I.get}${a.kinds ? `Download for ${k.id}` : `Download ${a.name}`}</a>
<p class="got" role="status" hidden>Your download should start now. If your browser warns about the file, choose <b>Keep</b>. ${a.all ? `Nothing happening? Get it from <a href="${a.all}">the versions page</a>.` : 'Nothing happening? Press the button again.'}</p>
<ol class="tr">${k.steps.map(t => `<li><h4>${t[0]}</h4><p>${t[1]}</p></li>`).join('')}</ol>${k.more ? `<details><summary>${k.more[0]}</summary>${k.more[1]}</details>` : ''}${k.tested ? `<p class="same">${k.tested}</p>` : ''}</article>`).join('')}</div>${a.steps ? `<div class="links"><a href="${a.steps}">Full guide and help</a></div>` : ''}</section>
<section class="s lists txt" style="max-width:none"><div><h2>What you need</h2><p>${a.needs}</p></div><div><h2>${a.note[0]}</h2><p>${a.note[1]}</p></div></section>
<section class="s txt"${Y}><div data-check><h2>Check the file</h2><p>The SHA-256 of version <span data-version>${a.version || ''}</span> is <code data-sha>${a.sha || ''}</code></p></div><div class="links"><a data-privacy href="${a.privacy || link('privacy') + (one ? '' : '#' + a.id)}">Privacy in ${a.name}</a>${a.report ? `<a href="${a.report}">Report a problem</a>` : ''}${a.all ? `<a href="${a.all}">All versions</a>` : ''}</div></section>
${ad}
<section class="s"><h2>More by Digital Random</h2><div class="shelf">${apps.filter(b => b !== a).map(b => `<a${ref(b)} href="${link(b.id)}">${cover(b)}<b>${b.name}</b><small>${b.line}</small></a>`).join('')}</div></section></div>`; };

const help = () => `<div class="in txt" style="margin:0"><section class="s"><h1>Help</h1>
<h3>Which apps can I download now?</h3><p class="can">${apps.map(a => `<span${ref(a)}${when(a, true)}><a href="${link(a.id)}">${a.name}</a></span>`).join('')}<b hidden>None right now</b>. The other apps get a Download button on their page when they are ready.</p>
<h3>My phone warns me about the file</h3><p>Android warns about every app from outside Google Play. Check that you came from this site. Do not turn off your device's protection.</p>
<h3>Android says "App not installed"</h3><p>An older copy is often the reason. Uninstall it, then open the file again.</p>
<div${ref(ready)}><h3>Pulse shows the wrong place on my map</h3><p>That is what Pulse does. Press <b>Stop</b> in its notification to get your real location back.</p></div>
<h3>Something else is wrong</h3><p>Write it on the <a href="${ready.report}">problem page</a>. That page is public, so leave out personal details.</p></section></div>`;
const privacy = () => `<div class="in txt" style="margin:0"><section class="s"><h1>Privacy</h1>
<h3>This website</h3><p>It has no cookies, no counters and no forms. It is hosted on GitHub, and GitHub sees your visit, as any website host does.</p><p>Each page also asks our own service, which runs at Cloudflare, which apps to show. Cloudflare sees that request, as any host does. We do not keep a record of your visit.</p>
<h3>Ads</h3><p>The website can show a banner from Digital Random or another business. Our service chooses it by your country or province, which it works out from your internet connection and does not store. We do not count views or clicks. If you open an ad, the rules of that website apply.</p>
<h3>Downloads</h3><p>The files are on GitHub too, so GitHub sees when you download one.</p>
<h3>Our service in the apps</h3><p>The apps use the same service, named AdHub. It sees your internet address, as any website does, and does not store it. It chooses ads by your approximate area, never by a profile of you. If you open an ad, the rules of that website apply. An update comes from GitHub, and only when you press Update.</p><p>Where usage is counted, detailed records are kept for up to 90 days and daily figures for up to 400 days. The random number is kept only in scrambled form. If you delete your data, ad totals without that number stay.</p></section>
${apps.map(a => `<section class="s app" id="${a.id}"${ref(a)}><h2>${cover(a)}${a.name}</h2><dl>${a.data.map(d => `<div><dt>${d[0]}</dt><dd>${d[1]}</dd></div>`).join('')}</dl>${a.privacy ? `<div class="links"><a href="${a.privacy}">All details about ${a.name}</a></div>` : ''}</section>`).join('')}
<section class="s"><h2>Good to know</h2><p>A lawyer has not reviewed this page. Questions? Write on the <a href="${ready.report}">problem page</a>. That page is public, so leave out personal details.</p></section></div>`;

const css = fs.readFileSync(R('src/site.css'), 'utf8'), js = fs.readFileSync(R('src/site.js'), 'utf8');
const side = id => `<a class="skip" href="#main">Skip to the page</a><nav class="side" aria-label="Main"><a class="brand" href="${link('')}"><img src="${img('icon.png')}" alt="" width="36" height="36">Digital Random</a>
${[['', 'Home', I.home], ['help', 'Help', I.help], ['privacy', 'Privacy', I.lock]].map(([p, n, i]) => `<a class="l" data-p="${p || 'home'}" href="${link(p)}"${p === id ? ' aria-current="page"' : ''}>${i}${n}</a>`).join('')}<h2>Apps</h2>${apps.map(a => `<a class="l"${ref(a)} data-adhub="${a.adhub}" data-on="${a.on}" data-state="${state(a)}" data-p="${a.id}" href="${link(a.id)}"${a.id === id ? ' aria-current="page"' : ''}>${cover(a)}${a.name}</a>`).join('')}</nav>`;
const foot = id => { const i = apps.findIndex(a => a.id === id), a = apps[i] || ready, j = apps.indexOf(a), b = d => { const t = apps[j + d]; return `<a class="ic${t ? '' : ' off'}" href="${link((t || a).id)}" aria-label="${d < 0 ? 'Previous' : 'Next'} app">${d < 0 ? I.l : I.r}</a>`; };
return `<footer><div class="in"><p>Made by Digital Random. These apps are not made by or connected with Google, Microsoft, Facebook, YouTube or TikTok.</p></div></footer>
<div class="play" data-at="${a.id}">${b(-1)}<a class="now" href="${link(a.id)}">${cover(a)}<span><b>${a.name}</b><small>${state(a)}</small></span></a>${b(1)}</div>
<nav class="tabs" aria-label="Pages">${[['', 'Home', I.home], ['help', 'Help', I.help], ['privacy', 'Privacy', I.lock]].map(([p, n, x]) => `<a data-p="${p || 'home'}" href="${link(p)}"${p === id ? ' aria-current="page"' : ''}>${x}${n}</a>`).join('')}</nav>`; };
const pages = [['', 'Digital Random apps', 'Apps for Android and Windows by Digital Random. See what each one does and download the ones that are ready.', home], ...apps.map(a => [a.id, `${a.name} by Digital Random`, a.about, () => app(a)]), ['help', 'Help | Digital Random', 'Answers about installing Digital Random apps.', help], ['privacy', 'Privacy | Digital Random', 'What this website and its downloads do with your data.', privacy]];

if (one) {
  let h = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Digital Random apps</title><meta name="claude:search" content="Private preview of the Digital Random apps website. The home page has a row of app covers that flip as you swipe, like a music app, and each app has its own page with features, needs and downloads."><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css.replace(/url\((\w[\w-]*\.woff2)\)/g, (_, f) => `url(${data(f)})`)}</style></head><body>${side('')}<main id="main">${pages.map(p => `<div data-page="${p[0] || 'home'}"${p[0] ? ' hidden' : ''}>${p[3]()}</div>`).join('')}</main>${foot('')}
<script>${js}</script><script>{const P=[...document.querySelectorAll('[data-page]')],A=${JSON.stringify(apps.map(a => ({ id: a.id, name: a.name, state: state(a) })))};
const show=()=>{const id=location.hash.slice(1);if(id==='main')return;const p=P.find(x=>x.dataset.page===id)||P[0];P.forEach(x=>x.hidden=x!==p);document.querySelectorAll('[data-p]').forEach(a=>a.dataset.p===p.dataset.page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0);
const i=A.findIndex(a=>a.id===id);if(i>=0){const n=document.querySelector('.now');n.href='#'+id;n.querySelector('img').src=p.querySelector('.album img').src;n.querySelector('b').textContent=A[i].name;n.querySelector('small').textContent=A[i].state;document.querySelectorAll('.play .ic').forEach((a,k)=>{const t=A[i+(k?1:-1)];a.classList.toggle('off',!t);if(t)a.href='#'+t.id})}};addEventListener('hashchange',show);show()}</script></body></html>`;
  h = h.replace(/\{\{([\w.-]+)\}\}/g, (_, f) => data(f));
  fs.writeFileSync(R('preview.html'), h); console.log('preview.html', (h.length / 1e6).toFixed(1) + ' MB');
} else {
  fs.rmSync(R('docs'), { recursive: true, force: true }); fs.cpSync(R('assets'), R('docs/assets'), { recursive: true });
  fs.writeFileSync(R('docs/assets/site.css'), css); fs.writeFileSync(R('docs/assets/site.js'), js); fs.writeFileSync(R('docs/.nojekyll'), '');
  for (const [id, title, desc, body] of pages) { up = id ? '../' : ''; const a = apps.find(x => x.id === id);
    fs.mkdirSync(R('docs', id), { recursive: true });
    fs.writeFileSync(R('docs', id, 'index.html'), `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>${title}</title>\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<meta name="description" content="${esc(desc)}">\n<link rel="icon" href="${up}assets/icon.png">\n<link rel="preload" as="fetch" crossorigin href="https://adhub.digitalrandom.workers.dev/v1/site">\n<script>document.documentElement.className='wait'</script>\n<link rel="stylesheet" href="${up}assets/site.css?1.2">\n</head>\n<body>\n${side(id)}\n<main id="main"${a ? ` style="--c:${a.color}"` : ''}>${body()}</main>\n${foot(id)}\n<script src="${up}assets/site.js?1.2"></script>\n</body>\n</html>\n`); }
  console.log('docs/', pages.length, 'pages');
}
