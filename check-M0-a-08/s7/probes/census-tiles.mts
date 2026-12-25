// P8b: the runner's tileRings family, base against tree, each newly refused case held to the oracles' piece AS DRAWN.
import { writeFileSync } from 'node:fs';
const S = '/home/user/maps-scratch/waves/check-M0-a-08/s7';
const n = Number(process.argv[2] ?? '10000');
const tk = await import(`${S}/mirror/packages/testkit/src/index.ts`);
const rj = await import(`${S}/mirror/packages/testkit/src/invariants/regionJudge.ts`);
const tree = await import(`${S}/mirror/packages/kernel/src/arr/tileRings.ts`);
const base = await import(`${S}/base/packages/kernel/src/arr/tileRings.ts`);
await tk.loadOracles();
const prim = tk.fuzzPrimitive('tileRings');
const st: any = { n, bothLaid: 0, bothRefused: 0, treeOnly: 0, baseOnly: 0, other: {}, treeOnlyDrawnHole: 0, treeOnlySnappedHoleOnly: 0, treeOnlyNoHole: [] as string[], treeOnlyNoAnswer: 0, baseRefusedNoDrawnHole: 0, baseOnlyDrawnHole: 0, baseOnlyNoDrawnHole: 0, baseCodes: {}, treeCodes: {} };
const holeBy = (rings: any[], i: number): (boolean | null)[] => ['clipper2', 'polygon-clipping'].map((e) => { const o = i === 0 ? tk.oracleBoolean('union', [rings[0]], [], 'nonzero', e) : tk.oracleBoolean('difference', [rings[i]], rings.slice(0, i), 'nonzero', e); return o.ok ? rj.hasHole(o.rings) : null; });
const probe = { ...prim, run: (input: any) => {
  const t = tree.tileRings(input.rings), b = base.tileRings(input.rings);
  const key = (r: any): string => (r.ok ? 'ok' : `${r.code}/${r.detail}`);
  st.treeCodes[key(t)] = (st.treeCodes[key(t)] ?? 0) + 1; st.baseCodes[key(b)] = (st.baseCodes[key(b)] ?? 0) + 1;
  const tOver = !t.ok && t.detail === 'overlap', bOver = !b.ok && b.detail === 'overlap';
  if (t.ok && b.ok) st.bothLaid += 1;
  else if (tOver && bOver) st.bothRefused += 1;
  else if (tOver && b.ok) {
    st.treeOnly += 1;
    const drawn = holeBy(input.rings, t.ring);
    if (drawn.includes(true)) st.treeOnlyDrawnHole += 1;
    else if (drawn.every((x: any) => x === null)) st.treeOnlyNoAnswer += 1;
    else { const snapped = holeBy(rj.snapRoundTogether(input.rings), t.ring); if (snapped.includes(true)) { st.treeOnlySnappedHoleOnly += 1; (st.snappedOnlyInputs ??= []).push(JSON.stringify(input.rings)); } else if (st.treeOnlyNoHole.length < 30) st.treeOnlyNoHole.push(JSON.stringify(input.rings)); }
  } else if (bOver && t.ok) { st.baseOnly += 1; const drawn = holeBy(input.rings, b.ring); if (drawn.includes(true)) st.baseOnlyDrawnHole += 1; else { st.baseOnlyNoDrawnHole += 1; (st.baseOnlyInputs ??= []).push(JSON.stringify(input.rings)); } }
  else st.other[`${key(t)} | ${key(b)}`] = (st.other[`${key(t)} | ${key(b)}`] ?? 0) + 1;
  return { code: 'ok', problems: [], warnings: [] };
} };
const r = tk.runFuzz(probe, n);
st.report = { runs: r.runs, ok: r.ok, skipped: r.skipped, crashes: r.crashes, hangs: r.hangs, failures: (r.failures ?? []).slice(0, 3) };
writeFileSync(`${S}/census/tiles-${n}.json`, JSON.stringify(st, null, 1));
console.log(JSON.stringify({ ...st, treeOnlyNoHole: st.treeOnlyNoHole.length, snappedOnlyInputs: (st.snappedOnlyInputs ?? []).length, baseOnlyInputs: (st.baseOnlyInputs ?? []).length }));
