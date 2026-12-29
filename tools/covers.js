// Makes assets/cover-<id>.webp from src/covers.js. Needs Playwright and ImageMagick. Run it only after changing a cover.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const covers = require('../src/covers'), A = path.join(__dirname, '../assets');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 600, height: 600 }, deviceScaleFactor: 1.4 });
  const font = fs.readFileSync(A + '/display.woff2').toString('base64');
  for (const [id, svg] of Object.entries(covers)) {
    await p.setContent(`<style>@font-face{font-family:"DR Display";src:url(data:font/woff2;base64,${font})}body{margin:0}svg{display:block}</style>${svg}`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(100);
    const png = `/tmp/cover-${id}.png`; await p.screenshot({ path: png });
    execFileSync('convert', [png, '-quality', '88', `${A}/cover-${id}.webp`]);
  }
  await b.close();
})();
