// the hand cases the pins are drawn from, printed: run on the base and on the tree
import type { Feature } from '../src/growth/legality.js';
import { FeatureIndex, legal } from '../src/growth/legality.js';
import { pruneAndTrim, wayLines, type GrowthState } from '../src/growth/index.js';
import { growStreets, growthRules, joinState } from '../src/growth/proposals.js';
import { generated } from '../src/enceinte/water.js';
import { GROUND, handCase, lay, P, scripted, segs, tables } from '../test/growth/s5cd/support.js';
import { faults } from './faults.js';
type Pt = readonly [number, number];
type W = readonly [string, string, readonly Pt[], ('setback' | 'ring')?];
const wayOf = (id: string, cls: string): any => ({ id, class: cls, spine: { role: 'way', entity: id }, width: cls === 'primary' ? 800 : cls === 'lane' ? 300 : 600, from: { kind: 'junction', id: 'junction:98' }, to: { kind: 'junction', id: 'junction:99' }, growthStage: 1, epoch: 0, provisional: false, lifecycle: generated(0) });
const seed = (x: number, y: number, way = 'way:0', ax = 1, ay = 0): any => ({ at: P(x, y), way, along: { x: ax, y: ay }, side: 1 });
export function street(name: string, others: readonly W[], o: { u?: number; max?: number; seeds?: any[]; ring?: readonly Pt[]; lanes?: any[]; asked?: boolean } = {}): void {
  const { k, area } = handCase(o.ring === undefined ? 'dense_core' : 'ribbon');
  const features: Feature[] = o.ring === undefined ? area.features.slice() : [...area.features.filter((f) => f.kind === 'way'), ...segs(o.ring.map(([x, y]) => P(x, y)), true).map(([a, b]): Feature => ({ a, b, kind: 'boundary' }))];
  for (const [id, cls, l, kind] of others) {
    const pts = l.map(([x, y]) => P(x, y));
    lay(k, pts, kind === 'setback' ? 'setback' : 'way', id, kind === 'ring');
    for (const [a, b] of segs(pts, kind === 'ring')) features.push(kind === 'setback' ? { a, b, kind: 'band' } : { a, b, kind: 'way', way: id, cls: cls as never });
  }
  const still = scripted([0], [o.u ?? 0.5]);
  const rules = { ...area.rules, legality: { ...area.rules.legality, bias: false, clearanceCm: () => 100 } };
  const r = growStreets(k, { ...area, k: o.ring === undefined ? 1 : 3, rules, features, seeds: o.seeds ?? [seed(0, 0)], maxSegments: o.max ?? 2, firstWay: 20, firstJunction: 0, ...(o.lanes === undefined ? {} : { lanes: o.lanes }) }, { heading: still, retry: still, curvature: still, branch: scripted([0], [0.99]) });
  if (!r.ok) throw new Error(r.code);
  const at = (x: number, regime: string, walled: boolean, boundary: any): any => ({ k: x, regime, walled, boundary });
  const state = { kernel: k, key: GROUND, slice: { site: { tables, rung: 'CITY' } }, stages: [at(1, 'dense_core', true, null), at(2, 'walled_rings', true, null), at(3, 'ribbon', false, o.ring === undefined ? null : { set: { outline: o.ring.map(([x, y]) => P(x, y)) } })], ways: [wayOf('way:0', 'primary'), ...others.filter((w) => w[3] !== 'setback').map((w) => wayOf(w[0], w[1]))], junctions: [] } as unknown as GrowthState;
  joinState(state, r.value);
  const pr = pruneAndTrim({ state, k: o.ring === undefined ? 1 : 3, record: r.value });
  if (!pr.ok) throw new Error(pr.code);
  const p = k.plat(GROUND);
  console.log(`== ${name}`);
  for (const s of r.value.streets) console.log(`   ${s.way.id} ${s.way.class} ${String(s.ends)} meets ${String(s.meets)} to ${s.way.to.kind === 'junction' ? s.way.to.id : 'bearing'} | ${wayLines(k, [s.way.id], GROUND)[0].runs.map((q) => q.points.map((c) => `${String(c.x)},${String(c.y)}`).join(' ')).join(' / ')}`);
  console.log(`   ${state.junctions.map((j) => { const q = k.resolve(j.vertex, GROUND); return `${j.id.slice(9)} ${j.kind} [${j.arms.join(' ')}] ${q.view === 'vertices' ? q.vertices.map((v) => `${String(p.vertices.x[v])},${String(p.vertices.y[v])}`).join(' ') : q.view}`; }).join('; ')}`);
  console.log(`   rungs ${JSON.stringify(r.value.rungs)} steps ${JSON.stringify(r.value.steps)} pruned ${JSON.stringify(pr.value.pruned)} ${JSON.stringify(pr.value.refused)}`);
  const f = faults(k, state.ways, state.junctions, [r.value]);
  console.log(`   ${JSON.stringify(Object.fromEntries(Object.entries(f).filter(([q, v]) => Array.isArray(v) && v.length > 0 && !q.startsWith('open') && !q.startsWith('tail') && !q.startsWith('stub1'))))}`);
}
const walled = growthRules(tables, 'dense_core', 'CITY').legality;
export function judge(name: string, L: number, ways: readonly W[], clear = 100): void {
  const index = new FeatureIndex();
  for (const [id, cls, l] of ways) for (const [a, b] of segs(l.map(([x, y]) => P(x, y)))) index.add({ a, b, kind: 'way', way: id, cls: cls as never });
  const v: any = legal({ street: 1, class: 'secondary', at: P(0, 0), heading: 0, stepCm: L, turn: 0, steps: 3 }, { index, junctions: [], rules: { ...walled, bias: false, clearanceCm: () => clear } });
  console.log(`== ${name}: ${v.verdict === 'reject' ? `reject ${String(v.why)}` : `${String(v.ends)} ${String(v.via)} ${String(v.meets)} (${String(v.to.x)}, ${String(v.to.y)}) ${((v.heading * 180) / Math.PI).toFixed(1)} crosses ${v.crossings.map((c: any) => `${String(c.way)} ${String(c.at.x)},${String(c.at.y)}`).join(' ')} ${v.deflected ? 'deflected' : ''}`}`);
}

street('A tip beside the line', [['way:10', 'secondary', [[-5_990, 3_724], [-7, 3_973]]]], { u: 0.9 });
street('A2 a corner beside the line, both arms on one side', [['way:10', 'secondary', [[-5_990, 1_724], [-10, 2_000], [-6_000, 2_500]]]]);
street('A3 a ring whose first vertex stands beside the line', [['way:10', 'secondary', [[-10, 2_000], [-6_000, 2_500], [-6_000, 1_500]], 'ring']]);
street('A4 both ends of a way beside the line', [['way:10', 'secondary', [[-10, 1_000], [-3_000, 1_500], [-10, 2_000]]]]);
street('B a piece shared of the crossed way', [['way:10', 'secondary', [[-6_000, 1_900], [-10, 2_000], [12, 2_035], [5_000, 6_000]]]]);
street('C three ways on one vertex', [['way:10', 'primary', [[-6_000, 3_000], [6_000, 3_000]]], ['way:11', 'primary', [[0, 3_000], [-5_000, 6_000]]]]);
street('C2 401', [['way:3', 'lane', [[2_029, -904], [39, 1_415], [-1_969, 4_863]]], ['way:4', 'lane', [[367, 1_084], [-4_107, 7_058]]], ['way:5', 'primary', [[-43, 1_509], [998, 478]]]], { u: 0.5 });
street('D 4481 without way:5 and way:6', [['way:3', 'primary', [[-370, 2_011], [3_735, 7_309]]], ['way:4', 'secondary', [[-1_570, 133], [1_316, 4_324]]]], { max: 1 });
for (const l of [200, 299, 300, 1_100]) street(`E a lane of ${String(l)} cm`, [], { seeds: [], ring: [[-30_000, -20_000], [30_000, -20_000], [30_000, 9_000], [-30_000, 9_000]], lanes: [{ kind: 'close', way: 'way:0', line: [P(0, 0), P(0, l)] }] });
street('E2 a chain: a lane of 290 cm and one of 200 on it', [], { seeds: [], ring: [[-30_000, -20_000], [30_000, -20_000], [30_000, 9_000], [-30_000, 9_000]], lanes: [{ kind: 'close', way: 'way:0', line: [P(0, 0), P(0, 290)] }, { kind: 'close', way: 'way:20', line: [P(0, 150), P(200, 150)] }] });
street('E3 a lane of 290 cm that a lane of 9 m leaves', [], { seeds: [], ring: [[-30_000, -20_000], [30_000, -20_000], [30_000, 9_000], [-30_000, 9_000]], lanes: [{ kind: 'close', way: 'way:0', line: [P(0, 0), P(0, 290)] }, { kind: 'close', way: 'way:20', line: [P(0, 150), P(900, 150)] }] });
for (const d of [20, 24, 26, 30, 40, 60]) street(`I a setback line ${String(d)} cm behind the first knot`, [['enceinte:2', '', [[-20_000, 3_250 + d], [20_000, 3_250 + d]], 'setback']]);
street('I2 a way 20 cm behind the first knot', [['way:9', 'primary', [[-20_000, 3_270], [20_000, 3_270]]]]);
judge('F the foot on the near side', 3_635, [['way:3', 'lane', [[1_123, 74], [375, 54], [-353, -452]]], ['way:4', 'primary', [[-2_668, 1_351], [1_548, 158], [4_786, -4_166]]]]);
judge('F2 the foot across, the crossed way straight', 3_635, [['way:3', 'lane', [[1_000, 2_000], [1_000, -2_000]]], ['way:4', 'primary', [[-2_668, 1_351], [1_548, 158], [4_786, -4_166]]]]);
judge('G a way beside the leg', 3_000, [['way:3', 'lane', [[1_000, 2_000], [1_000, -2_000]]], ['way:4', 'primary', [[2_900, 500], [2_900, 6_000]]], ['way:5', 'lane', [[1_600, 300], [2_400, 510]]]], 150);
judge('G2 the same without the way crossed', 3_000, [['way:4', 'primary', [[2_900, 500], [2_900, 6_000]]], ['way:5', 'lane', [[1_600, 380], [2_400, 510]]]], 150);
judge('H a way that leaves the start for the same foot', 3_000, [['way:4', 'primary', [[2_900, 500], [2_900, 6_000]]], ['way:0', 'lane', [[-100, -3_000], [0, 0]]], ['way:5', 'lane', [[0, 0], [2_900, 500]]]]);
judge('H1 no such way', 3_000, [['way:4', 'primary', [[2_900, 500], [2_900, 6_000]]], ['way:0', 'lane', [[-100, -3_000], [0, 0]]]]);
judge('H2 the square foot of a meeting', 1_693, [['way:4', 'primary', [[687, 2_083], [3_486, -4_884]]], ['way:0', 'lane', [[-58, -2_999], [0, 0], [2_014, 2_223]]]]);
judge('H3 the same, the way at the start stops there', 1_693, [['way:4', 'primary', [[687, 2_083], [3_486, -4_884]]], ['way:0', 'lane', [[-58, -2_999], [0, 0]]]]);
judge('J N-s10c-1', 3_000, [['way:3', 'lane', [[2_000, 9_000], [2_000, -9_000]]], ['way:9', 'primary', [[3_124, 440], [2_500, -84], [3_224, -69], [3_055, -697]]]]);
