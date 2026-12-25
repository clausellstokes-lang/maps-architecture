const plat = '/home/user/maps-scratch/waves/build-M0-c-01-s15/snap2';
const S: any = await import(`${plat}/packages/layout/test/siting/support.ts`);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const C: any = await import(`${plat}/packages/layout/src/siting/course.ts`);
const La: any = await import(`${plat}/packages/layout/src/siting/lattice.ts`);
const R: any = await import(`${plat}/packages/layout/src/siting/routes.ts`);
const mode = process.argv[2];
const site = (seed: number, x0: number, w: number, y: number) => { const band = [S.P(x0, -100_000), S.P(x0 + w, -100_000), S.P(x0 + w, 100_000), S.P(x0, 100_000)]; return S.smallSite(seed, { water: { faces: [band], decks: [{ id: 'bridge:0', a: S.P(x0, y), b: S.P(x0 + w, y) }] } }); };

const d = (a: any, b: any) => (a && b ? Math.hypot(a.at.x - b.at.x, a.at.y - b.at.y) : NaN); let k = 0;
for (const x0 of [20000, 10000, 15000, 25000]) for (const y of [0, 10000]) for (let seed = 1; seed <= 40; seed++) { const st = site(seed, x0, 4000, y); st.tables = S.EVEN; const s = L.s3Slice(st, { requestedN: 3 }); const l = s.lattice; if (s.report.gateRungs.length) continue; const pts = l.points; const moved = s.routes.findIndex((r: any, i: number) => r.nodes.join() !== s.solvedRoutes[i].nodes.join()); if (moved < 0) continue; const g = s.gates[moved]; const p = s.picks[moved]; const cands = L.pickCandidates(s.pickSet); const near = cands.filter((c: number) => Math.hypot(pts[c].x - g.at.x, pts[c].y - g.at.y) < 12000 && c !== p.node); const others = s.picks.filter((_: any, i: number) => i !== moved);
  for (const c of near) { const far = cands.slice().sort((a: number, b: number) => { const m = (q: number) => Math.min(...[g, ...s.gates.filter((_: any, i: number) => i !== moved)].map((h: any) => L.angularGap(L.bearingCdeg(pts[q].x, pts[q].y), L.bearingCdeg(h.at.x, h.at.y)))); return m(b) - m(a); })[0];
    const mk = (o: number, r: number[]) => ({ ordinal: o, node: r[0], at: pts[r[0]], ranked: r, forced: false }); const picks = [...others.map((q: any, i: number) => mk(i, [q.node])), mk(2, [c]), mk(3, [p.node, far])]; const q = L.s3Slice(st, { requestedN: 4, picks }); const R0 = q.report.gateRungs; if (R0.length !== 1 || R0[0].rung !== 'redraw' || R0[0].ordinal !== 3 || q.gates.length !== 4) continue;
    const first = L.gateRoutes(L.plazaTree(l), picks).routes; const f = L.fieldT(l, first, L.stageA(st)); const t = L.stageThreshold(f, st.land.stagesHa[0] * 1e8).t; const set = L.levelSet(f, t, { keepClear: [s.plaza.ring], round: { reachCm: 15000, first: true } }); const g1 = L.gatesOnBoundary(first, t, set); if (g1.some((a: any, i: number) => g1.slice(0, i).some((b: any) => d(a, b) <= 10000)) || !La.inWater(l, g1[3]?.at)) continue;
    k++; console.log(x0, y, seed, 'others', others.map((q: any) => q.node).join(), 'c', c, 'deck', p.node, 'far', far, JSON.stringify(R0), g1.map((a: any) => La.inWater(l, a.at))); if (k > 6) process.exit(0); break; } }
console.log(k);
