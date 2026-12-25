const plat = '/home/user/maps-scratch/waves/build-M0-c-01-s15/snap2';
const S: any = await import(`${plat}/packages/layout/test/siting/support.ts`);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const C: any = await import(`${plat}/packages/layout/src/siting/course.ts`);
const mode = process.argv[2];
const B = (s: any, r: any) => C.bendsOf(r.nodes.map((i: number) => s.lattice.points[i]), 4000);
const steep = (s: any, r: any) => { let m = 0; const h = (i: number) => (s.lattice as any).heights?.[i]; return m; };
const minD = (s: any) => Math.round(Math.min(Infinity, ...s.gates.flatMap((g: any, i: number) => s.gates.slice(0, i).map((h: any) => Math.hypot(g.at.x - h.at.x, g.at.y - h.at.y)))));
const T0 = S.tablesWith({ ...S.EVEN_GROUND, 'walls/gateLaw/apartM': 0 });

const G = globalThis as any;
if (mode === 'twice') { let k = 0; for (const [a, b] of [[8000, 15000], [12000, 20000], [20000, 30000], [0, 0]]) for (const c of [0.2, 0.3, 0.6, 1]) for (let seed = 1; seed <= 25; seed++) { G.__TW = []; const h = (r: number) => c * (r < a ? r : r < b ? a : r - (b - a)); const s = L.s3Slice(S.onGround(S.smallSite(seed, { tables: S.EVEN }), (x: number, y: number) => 500_000 - h(Math.hypot(x, y)))); if (G.__TW.length) { k++; console.log(a, b, c, seed, JSON.stringify(G.__TW), 'laid', s.routes.map((r: any) => { const q = B(s, r); return `${Math.round(q.nearCm / 100)}/${q.turnBacks}`; }).join(' ')); } } console.log(k); }
if (mode === 'worst') { for (const c of [0.6, 1, 2, 3]) for (let seed = 1; seed <= 20; seed++) { G.__TRY = []; const s = L.s3Slice(S.onGround(S.smallSite(seed, { tables: S.EVEN }), (x: number, y: number) => 500_000 - c * Math.hypot(x, y))); if (G.__TRY.some((t: any) => t[0] > 1)) console.log(c, seed, JSON.stringify(G.__TRY), s.report.nearCm.join()); } }
if (mode === 'valley') for (let seed = 1; seed <= 10; seed++) for (const w of [2000, 4000]) {
  const mk = (tables: any) => S.onGround(S.smallSite(seed, { tables }), (x: number, y: number) => x > 10_000 ? 1 * Math.max(0, Math.abs(y) - w) * Math.min(1, (x - 10_000) / 5_000) : 0);
  const p0 = L.s3Slice(mk(T0)); const pts = p0.lattice.points; const cands = L.pickCandidates(p0.pickSet);
  const at = (deg: number) => cands.slice().sort((a: number, b: number) => L.angularGap(L.bearingCdeg(pts[a].x, pts[a].y), deg * 100) - L.angularGap(L.bearingCdeg(pts[b].x, pts[b].y), deg * 100));
  const e = at(80), f = at(100), far = at(270);
  const picks = (tail: number[]) => [[0, [e[0]]], [1, [f[0], ...tail]]].map(([o, r]: any) => ({ ordinal: o, node: r[0], at: pts[r[0]], ranked: r, forced: false }));
  for (const [nm, tail] of [['far', [f[1], f[2], far[0]]], ['near', [f[1], f[2]]]] as any) { const p = L.s3Slice(mk(T0), { requestedN: 2, picks: picks(tail) }); const q = L.s3Slice(mk(S.EVEN), { requestedN: 2, picks: picks(tail) }); console.log(seed, w, nm, minD(p), p.gates.length, '->', minD(q), q.gates.length, q.report.gateRungs.map((r: any) => `${r.rung}${r.ordinal}/${r.with}:${tail.indexOf(r.to)}`).join(' ')); }
}
if (mode === 'offered') for (let seed = 1; seed <= 10; seed++) { const mk = () => S.smallSite(seed, { tables: S.EVEN }); const p0 = L.s3Slice(mk()); const pts = p0.lattice.points; const a = p0.picks[0].node; const ba = L.bearingCdeg(pts[a].x, pts[a].y); const cands = L.pickCandidates(p0.pickSet).filter((c: number) => c !== a).sort((c: number, d: number) => Math.hypot(pts[c].x - pts[a].x, pts[c].y - pts[a].y) - Math.hypot(pts[d].x - pts[a].x, pts[d].y - pts[a].y));
  // a node 60-100 m from the nucleus on the far side
  let c = -1, best = Infinity; pts.forEach((p: any, i: number) => { const r = Math.hypot(p.x, p.y); if (r < 6000 || r > 12000 || p0.lattice.rim[i]) return; const g = L.angularGap(L.bearingCdeg(p.x, p.y), (ba + 18000) % 36000); if (g < best && L.angularGap(L.bearingCdeg(p.x, p.y), ba) >= 9000) { best = g; c = i; } });
  const mkp = (o: number, r: number[]) => ({ ordinal: o, node: r[0], at: pts[r[0]], ranked: r, forced: false, requestedBearingCdeg: ba });
  const s = L.s3Slice(mk(), { requestedN: 2, picks: [mkp(0, [a]), mkp(1, [a, cands[0], cands[1], c])] }); console.log(seed, a, cands.slice(0, 2), c, JSON.stringify(s.report.gateRungs.map((r: any) => [r.rung, r.attempt, r.from, r.to])), s.gates.length); }
