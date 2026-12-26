import { s3Slice, selectNodes } from '@@/packages/layout/src/index.ts';
import { EVEN, P, smallSite, solvedField } from '@@/packages/layout/test/siting/support.ts';
const lake = [P(15_000, -10_000), P(35_000, -10_000), P(35_000, 10_000), P(15_000, 10_000)];
const plans: Record<string, any> = {
  none: { faces: [lake], decks: [] },
  middle: { faces: [lake], decks: [{ id: 'bridge:0', a: P(15_000, 0), b: P(35_000, 0) }] },
  corner: { faces: [lake], decks: [{ id: 'bridge:0', a: P(31_000, 10_000), b: P(35_000, 6_000) }] },
};
for (const [name, water] of Object.entries(plans)) for (const rings of [{ walls: 2, growth: 1.6 }, { walls: 1 }, undefined] as any[]) for (let seed = 1; seed <= 12; seed += 1) {
  const s = s3Slice(smallSite(seed, { frameAreaHa: 900, walledHa: 100, water, tables: EVEN, ...(rings ? { rings } : {}) }), { requestedN: 3 });
  const plain = selectNodes(solvedField(s), s.threshold.t, [s.plaza.ring]).filled;
  if (s.levelSet.filled !== plain || seed === 5) console.log(name, JSON.stringify(rings), seed, s.site.land.stagesHa[0], 'filled', s.levelSet.filled, 'before', plain, JSON.stringify(s.report.river?.rivers), 'gates', s.gates.length, s.report.gateRungs.length);
}
