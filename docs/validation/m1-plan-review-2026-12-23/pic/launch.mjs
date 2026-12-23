// Angle 1's probe: does the pinned playwright-core 1.60.0 launch at all on this container, and with executablePath?
import { createRequire } from 'node:module';
import { existsSync, writeFileSync } from 'node:fs';
const require = createRequire('/home/user/maps-architecture/plat/packages/testkit/package.json');
const pw = require('playwright-core');
console.log('pinned executablePath:', pw.chromium.executablePath(), 'exists:', existsSync(pw.chromium.executablePath()));
try {
  const b = await pw.chromium.launch();
  console.log('plain launch: ok', b.version());
  await b.close();
} catch (e) {
  console.log('plain launch: FAILS:', String(e.message).split('\n').slice(0, 3).join(' | '));
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#f7f4ec"/><path d="M50 50H200V200H50Z" fill="#c9b99b"/><path d="M10 280L390 20" stroke="#5a7fa8" stroke-width="7" fill="none"/></svg>`;
for (const exe of ['/opt/pw-browsers/chromium_headless_shell', '/opt/pw-browsers/chromium']) {
  const t0 = performance.now();
  try {
    const b = await pw.chromium.launch({ executablePath: exe });
    const page = await b.newPage({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 1 });
    await page.setContent(`<body style="margin:0">${svg}</body>`);
    const png1 = await page.screenshot({ type: 'png' });
    const png2 = await page.screenshot({ type: 'png' });
    console.log(exe, 'version', b.version(), 'png bytes', png1.length, 'twice equal', Buffer.compare(png1, png2) === 0, Math.round(performance.now() - t0) + ' ms');
    writeFileSync(`/home/user/maps-scratch/m1review/pic/launch-${exe.split('/').pop()}.png`, png1);
    await b.close();
  } catch (e) {
    console.log(exe, 'FAILS:', String(e.message).split('\n').slice(0, 4).join(' | '));
  }
}
