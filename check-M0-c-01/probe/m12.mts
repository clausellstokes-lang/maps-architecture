// m12.mts <plat dir>: fwall.test.ts's 'two routes at one point' with walls.json's gateLaw.apartM at 0 (the cell's "today's rule")
const [plat] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const SUP: any = await import(`${plat}/packages/layout/test/siting/support.ts`);
const zero = SUP.tablesWith({ ...SUP.EVEN_GROUND, 'walls/gateLaw/apartM': 0 });
for (const [name, tables] of [['apartM 100', SUP.EVEN], ['apartM 0', zero]] as const) {
  const site = SUP.smallSite(11, { tables });
  const plain = L.s3Slice(SUP.smallSite(11, { tables }));
  const pts = plain.lattice.points;
  const a = plain.picks[0].node;
  const ba = L.bearingCdeg(pts[a].x, pts[a].y);
  let c = -1; let gap = -1;
  for (const k of L.pickCandidates(plain.pickSet)) { const g = L.angularGap(L.bearingCdeg(pts[k].x, pts[k].y), ba); if (g > gap) { gap = g; c = k; } }
  const pick = (ordinal: number, node: number, ranked: number[]) => ({ ordinal, node, at: pts[node], ranked, forced: false });
  const s = L.s3Slice(site, { requestedN: 2, picks: [pick(0, a, [a]), pick(1, a, [a, c])] });
  const d = s.gates.length === 2 ? Math.hypot(s.gates[0].at.x - s.gates[1].at.x, s.gates[0].at.y - s.gates[1].at.y) : null;
  console.log(name, 'rungs', JSON.stringify(s.report.gateRungs.map((r: any) => [r.rung, r.ordinal, r.attempt])), 'gates', s.gates.length, 'apart cm', d);
}
