import { fixture, P } from '/home/user/maps-architecture/plat/packages/layout/test/infill/fabric/support.ts';
import { drawing, planOf } from '/home/user/maps-architecture/plat/packages/layout/test/infill/plan/support.ts';
const REAR = { tables: { interior: drawing('rearPlots') } };
let n = 0;
for (const w of [600, 500, 690]) for (const leg of [1400, 1800, 2400]) for (const side of [3000, 4500, 6000]) for (let seed = 1; seed <= 12; seed++) {
  // a field with a bent finger at its upper right: up, then right
  const pts: [number, number][] = [[0, 0], [side, 0], [side, side], [side, side + leg], [side + leg, side + leg], [side + leg, side + leg + w], [side - w, side + leg + w], [side - w, side], [0, side]];
  const uniq = pts.filter((p, i) => i !== 2);
  const f = fixture(60_000, [{ id: 'way:ring', cls: 'lane', widthCm: 100, points: uniq.map(([x, y]) => P(x, y)), closed: true }], [{ seeds: [P(1000, 1000)], prosperity: 0.3, density: 0.5 }], { seed });
  try {
    const a = planOf(f, { byTree: true }, REAR), b = planOf(f, { byTree: true, ground: true }, REAR);
    const why = b.report.rungs.filter((r) => r.why === 'floor');
    const whya = a.report.rungs.filter((r) => r.why === 'floor');
    if (why.length > whya.length) {
      const face = why[0].face;
      console.log(w, leg, side, seed, 'lanes', a.lanes.length, b.lanes.length, b.report.rungs.filter((r) => r.face === face).map((r) => `${r.rung}${r.attempt}:${r.outcome}:${r.why ?? ''}`).join(' '));
      if (++n > 12) process.exit(0);
    }
  } catch (e) { console.log('x', String(e).slice(0, 80)); }
}
