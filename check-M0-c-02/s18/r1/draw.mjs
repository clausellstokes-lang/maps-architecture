function mulberry(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
for (const seed of process.argv.slice(2).map(Number)) {
  const r = mulberry(seed * 7907 + 13);
  const h = Math.round(370 + 120 * r()); const arc = Math.round(10 + 120 * r()); const n = 2 + Math.floor(3 * r());
  const top = h - arc - 5; const ys = []; let y = top - 40 * r();
  for (let k = 0; k < n; k += 1) { ys.push(Math.round(y)); y -= 25 + 70 * r(); }
  const streets = ys.map((v) => `slant(${h}, ${v}, ${Math.round(-50 + 100 * r())}, ${r() < 0.3 ? 20 : 150})`);
  const kind = r(); const slide = r() < 0.5 ? 0 : 4000;
  let water = '';
  if (kind < 1 / 3) { const wide = Math.round(20 + 40 * r()), deg = Math.round(-15 + 30 * r()), dx = Math.round(-10 + 20 * r()), y0 = Math.round(-200 + 400 * r()); water = ` river ${wide} m wide, ${deg} deg, through (${h + dx}, ${y0})`; }
  else if (kind < 0.5) { const px = Math.round(h - 40 + 80 * r()), py = Math.round(ys[0] - 150 * r()), rad = Math.round(25 + 30 * r()); water = ` pond radius ${rad} at (${px}, ${py}), 48 points`; }
  console.log(seed, `made(${h}, ${arc}, [${streets.join(', ')}, west(${h})], { crossingSlideCm: ${slide} })${water}`);
}
