// SVG -> PNG with the pinned playwright-core 1.60.0 over the container's own Chromium, and the share of pixels per tone
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire('/home/user/maps-architecture/plat/packages/testkit/package.json');
const pw = require('playwright-core');
const TONES = { paper: [0xf6, 0xf1, 0xe4], ground: [0xd8, 0xcb, 0xb0], ink: [0x2b, 0x24, 0x1d], casing: [0x4a, 0x41, 0x38], water: [0x8f, 0xb0, 0xc4] };
const b = await pw.chromium.launch({ executablePath: process.env.PLAT_CHROMIUM ?? '/opt/pw-browsers/chromium_headless_shell' });
for (const f of process.argv.slice(2)) {
  const svg = readFileSync(f, 'utf8');
  const page = await b.newPage({ viewport: { width: 1600, height: 1600 }, deviceScaleFactor: 1 });
  const t0 = performance.now();
  await page.setContent(`<body style="margin:0">${svg}</body>`);
  const png = await page.screenshot({ type: 'png' });
  const png2 = await page.screenshot({ type: 'png' });
  const ms = Math.round(performance.now() - t0);
  writeFileSync(f.replace(/\.svg$/, '.png'), png);
  const share = await page.evaluate(async ([src, tones]) => {
    const img = new Image(); img.src = src; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data; const out = {}; const exact = {};
    const names = Object.keys(tones); let n = 0;
    for (let i = 0; i < d.length; i += 4) { n++; let best = null, bd = 1e9; for (const k of names) { const t = tones[k]; const q = (d[i] - t[0]) ** 2 + (d[i + 1] - t[1]) ** 2 + (d[i + 2] - t[2]) ** 2; if (q < bd) { bd = q; best = k; } } out[best] = (out[best] ?? 0) + 1; if (bd === 0) exact[best] = (exact[best] ?? 0) + 1; }
    const pc = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, +((100 * v) / n).toFixed(3)]));
    return { nearestTonePercent: pc(out), exactTonePercent: pc(exact) };
  }, [`data:image/png;base64,${png.toString('base64')}`, TONES]);
  console.log(f.split('/').pop(), 'svg MB', (svg.length / 1e6).toFixed(2), 'png kB', Math.round(png.length / 1e3), 'two shots equal', Buffer.compare(png, png2) === 0, 'ms', ms, JSON.stringify(share));
  await page.close();
}
console.log('browser', b.version());
await b.close();
