// q2.mts <plat> <family flat|river> <seeds...>: the pins' measures with the rings drawn
const [plat, fam, from, to] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const C: any = await import(`${plat}/packages/layout/src/siting/course.ts`);
const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
const chords = (p: any[], arm = 11000, step = 1000) => { const s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y)); const at = (t: number) => { let k = 1; while (k < p.length - 1 && s[k] < t) k++; const f = (t - s[k - 1]) / (s[k] - s[k - 1]); return { x: p[k - 1].x + f * (p[k].x - p[k - 1].x), y: p[k - 1].y + f * (p[k].y - p[k - 1].y) }; }; const out: number[] = []; for (let t = 0; t + arm <= s[s.length - 1]; t += step) { const a = at(t), b = at(t + arm); out.push(((Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI) % 60 + 60) % 60); } return out; };
const near = (a: number[]) => a.filter((x) => Math.min(x, 60 - x) <= 7.5).length;
const minRect = (r: any[]) => { let best = Infinity, ratio = 0; for (let i = 0; i < r.length; i++) { const q = r[(i + 1) % r.length]; const l = Math.hypot(q.x - r[i].x, q.y - r[i].y); const cx = (q.x - r[i].x) / l, cy = (q.y - r[i].y) / l; let a0 = 1e18, a1 = -1e18, b0 = 1e18, b1 = -1e18; for (const p of r) { const a = p.x * cx + p.y * cy, b = -p.x * cy + p.y * cx; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); } const A = (a1 - a0) * (b1 - b0); if (A < best) { best = A; ratio = Math.max(a1 - a0, b1 - b0) / Math.min(a1 - a0, b1 - b0); } } return ratio; };
let cN = 0, cA = 0, sN = 0, sA = 0, off = 0, roads = 0, worst = 0; const ratios: number[] = []; let drops = 0, tm = 0;
for (let seed = Number(from); seed <= Number(to); seed++) {
  let q: any;
  const t0 = performance.now();
  if (fam === 'flat') q = L.s3Slice(L.flatFixture(seed, { rings: 'drawn' }));
  else { const bp = L.RIVER_BLUEPRINT; const reg = L.createRegistry(); L.registerBase(reg); const pr = reg.products.get('base'); pr.stages.splice(0, pr.stages.length, ...pr.stages.map((s: any) => ['S1', 'S3'].includes(K.stageText(s.id)) ? s : Object.freeze({ ...s, run: () => K.ok({}) }))); q = L.run(reg, { ...bp, seed }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] }).model.data.get('s3.slice'); }
  const ms = performance.now() - t0; tm += ms;
  const l = q.lattice; const P = (n: number[]) => n.map((v) => l.points[v]);
  let o = 0; const inner: any[] = [], outer: any[] = [];
  q.gates.forEach((g: any) => { const r = q.routes.find((x: any) => x.ordinal === g.ordinal); const a = r.nodes.slice(0, g.routeIndex + 1), b = r.nodes.slice(g.routeIndex + 1); inner.push({ nodes: a }); outer.push({ nodes: b }); const ca = chords(P(a)), cb = chords(P(b)); sN += ca.length; sA += near(ca); cN += cb.length; cA += near(cb); roads++; const e = l.points[r.nodes[r.nodes.length - 1]]; const be = Math.atan2(e.x - g.at.x, e.y - g.at.y) * 180 / Math.PI, bg = Math.atan2(g.at.x, g.at.y) * 180 / Math.PI; const d = Math.abs(((be - bg + 540) % 360) - 180); if (d > 20) o++; });
  off += o;
  const bs = q.gates.map((g: any) => (Math.atan2(g.at.x, g.at.y) * 180 / Math.PI + 360) % 360).sort((a: number, b: number) => a - b); const gap = Math.max(...bs.map((b: number, i: number) => (i + 1 < bs.length ? bs[i + 1] - b : bs[0] + 360 - b))); worst = Math.max(worst, gap);
  const R = minRect(q.levelSet.outline); ratios.push(R); drops += q.report.gatesDropped;
  console.log(seed, Math.round(ms), 'gates', q.gates.length, 'of', q.n, 'off20', o, 'gap', Math.round(gap), 'L/W', R.toFixed(2), 'rungs', q.report.gateRungs.map((r: any) => r.rung[0] + r.rung[2]).join(), 'near', q.report.nearCm.filter((x: number) => x > 0).join(), 'meet in/out/all', C.meetAgain(inner), C.meetAgain(outer), q.report.meetAgain, 'uns', q.report.unserved.length);
}
ratios.sort((a, b) => a - b);
console.log('roads', roads, 'off20', off, 'worst gap', worst.toFixed(0), 'median L/W', ratios[ratios.length >> 1].toFixed(2), 'axis country', (cA / cN).toFixed(3), 'streets', (sA / sN).toFixed(3), 'drops', drops, 'ms', Math.round(tm));
