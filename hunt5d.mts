const plat = '/home/user/maps-scratch/waves/build-M0-c-01-s15/snap2';
const S: any = await import(`${plat}/packages/layout/test/siting/support.ts`);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const C: any = await import(`${plat}/packages/layout/src/siting/course.ts`);
const La: any = await import(`${plat}/packages/layout/src/siting/lattice.ts`);
const R: any = await import(`${plat}/packages/layout/src/siting/routes.ts`);
const mode = process.argv[2];
const site = (seed: number, x0: number, w: number, y: number) => { const band = [S.P(x0, -100_000), S.P(x0 + w, -100_000), S.P(x0 + w, 100_000), S.P(x0, 100_000)]; return S.smallSite(seed, { water: { faces: [band], decks: [{ id: 'bridge:0', a: S.P(x0, y), b: S.P(x0 + w, y) }] } }); };
if (mode === 'decks') { let k = 0; const part = Number(process.argv[3]); for (const x0 of [[20000, 25000], [16000, 22000], [18000, 24000, 14000]][part]) for (const y of [10000, 0, 5000, -10000, 20000]) for (const w of [2000]) for (const N of [6, 5, 7]) for (let seed = 1; seed <= 70; seed++) {
  const s = L.s3Slice(site(seed, x0, w, y), { requestedN: N }); const redraws = s.report.gateRungs; if (redraws.length !== 1 || redraws[0].rung !== 'redraw' || s.gates.length !== N) continue;
  const l = s.lattice; const tree = L.plazaTree(l); const fp = s.picks.map((p: any) => ({ ...p, node: p.ranked[0], at: l.points[p.ranked[0]] })); const first = L.gateRoutes(tree, fp).routes; if (first.length !== N) continue;
  const f = L.fieldT(l, first, L.stageA(s.site)); const t = L.stageThreshold(f, s.site.land.stagesHa[0] * 1e8).t; const set = L.levelSet(f, t, { keepClear: [s.plaza.ring], round: { reachCm: 15000, first: true } }); const g = L.gatesOnBoundary(first, t, set);
  const wet = g.map((q: any, i: number) => (q && La.inWater(l, q.at) ? i : -1)).filter((i: number) => i >= 0); if (wet.length !== 1 || wet[0] !== redraws[0].ordinal) continue;
  if (g.some((a: any, i: number) => g.slice(0, i).some((b: any) => a && b && Math.hypot(a.at.x - b.at.x, a.at.y - b.at.y) <= 10000))) continue;
  k++; console.log(x0, w, y, N, seed, JSON.stringify(redraws), wet); if (k > 6) process.exit(0); } console.log(k); }
