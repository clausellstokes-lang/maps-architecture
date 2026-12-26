// p41.mts <plat root>: nine gates (three wards by the limit, six left out) and, LAST of the features, a bridgehead outside the wall:
// the order of `seedsDropped`. The checker's own.
const root = process.argv[2];
const T = await import(`${root}/packages/layout/test/districts/support.ts`);
const P = T.P;
const gates = Array.from({ length: 9 }, (_, i) => ({ id: `gate:${String(i)}`, kind: 'gate', anchor: { kind: 'point', at: P(i * 10_000 + 10_000, 0), touching: true, within: [P(0, 0), P(100_000, 0), P(100_000, 100_000), P(0, 100_000)], outside: [] } }));
const head = { id: 'bridge:0/end:0', kind: 'bridgehead', anchor: { kind: 'point', at: P(102_000, 25_000) } };
const THREE = { strips: ['E', 'N', 'W'].map((side) => ({ side, at: 450, along: 100, out: 300 })), lines: [{ pts: [[1000, 500], [2500, 500]], class: 'primary' }, { pts: [[500, 1000], [500, 2500]], class: 'primary' }, { pts: [[0, 500], [-2500, 500]], class: 'primary' }] };
for (const features of [[...gates, head], [head, ...gates], [...gates.slice(0, 4), head, ...gates.slice(4)]]) {
  const t = T.madeTown(THREE);
  const out = T.s6Run({ ...t.input, features });
  const d = out.report.seedsDropped;
  console.log(JSON.stringify({ dropped: d, inFeaturesOrder: JSON.stringify(d) === JSON.stringify(features.map((f: any) => f.id).filter((id: string) => d.includes(id))) }));
}
process.exit(0);
