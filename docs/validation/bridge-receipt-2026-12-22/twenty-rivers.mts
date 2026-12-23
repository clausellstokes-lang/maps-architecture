// The two readings (today's receipt, the proposed one) on small hand-built rivers: one river band 40 m wide across a
// 400 x 400 m arena, two crossing sites, ways, and whatever line the case lays over a deck. Seconds.
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
const root = '/home/user/wt-now/plat';
const at = (p: string): string => pathToFileURL(join(root, p)).href;
const K: any = await import(at('packages/kernel/src/index.ts'));
const R: any = await import(at('bench/src/site/receipts.ts'));
const Q: any = await import(pathToFileURL('/home/user/maps-scratch/q258/proof/receipts-patched.ts').href);
const GROUND = { layer: 'ground', part: 0 };
const P = (x: number, y: number): any => ({ x, y });
const GEN = { existence: 'generated', flags: { locked: false, pinned: false, edited: false, assigned: false }, since: { epoch: 0, seq: 0 } };
const spec = (level: number, st: string): any => ({ key: GROUND, level, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: K.STAGES[st] }, stage: K.STAGES[st], rederivesFrom: K.STAGES[st], workLimit: 100_000_000 });

function build(): any {
  const frame = { widthCm: 40_000, heightCm: 40_000, aspect: 1, marginShare: 0.3 };
  const plat = K.createPlat(GROUND, frame);
  K.attachIndex(plat, { gridCellCm: 5000 });
  const k = K.createKernel(new Map([[GROUND, plat]]), { spineWidths: () => null });
  const must = (r: any, what: string): void => { if (!r.ok) throw new Error(`${what}: ${r.code} ${r.detail}`); };
  must(k.tx(spec(0, 'S1'), (o: any) => k.geom.insertChain(o, [P(-20_000, -20_000), P(20_000, -20_000), P(20_000, 20_000), P(-20_000, 20_000)], [{ role: 'margin', entity: 'terrain:1' }], 'mandatory', { closed: true })), 'ring');
  // the river: x 0 ... 4000, y -15000 ... 15000; two sites at y = -5000 (bridge:1) and y = 5000 (bridge:2)
  const pts = [P(0, -15_000), P(4000, -15_000), P(4000, -5000), P(4000, 5000), P(4000, 15_000), P(0, 15_000), P(0, 5000), P(0, -5000)];
  const knots = [{ index: 7, role: 'deck_end', ordinal: 0, entity: 'bridge:1' }, { index: 2, role: 'deck_end', ordinal: 1, entity: 'bridge:1' }, { index: 6, role: 'deck_end', ordinal: 0, entity: 'bridge:2' }, { index: 3, role: 'deck_end', ordinal: 1, entity: 'bridge:2' }];
  must(k.tx(spec(0, 'S1'), (o: any) => {
    const i = k.geom.insertChain(o, pts, [{ role: 'shore', entity: 'river:1' }, { role: 'bank', entity: 'river:1' }], 'mandatory', { closed: true, knots, pinned: [2, 3, 6, 7] });
    if (!i.ok) return i;
    const loc = k.geom.pointLocate(GROUND, 0, P(2000, 0));
    return k.geom.setOwner(o, [loc.face], 'river:1');
  }), 'river');
  const water = { bodies: [{ id: 'river:1', kind: 'river', face: { owner: 'river:1', level: 0 }, shore: { role: 'shore', entity: 'river:1' }, lifecycle: GEN }], bridges: [] as any[] };
  const line = (role: string, entity: string, q: any[], st = 'S5'): void => {
    must(k.tx(spec(1, st), (o: any) => k.geom.insertChain(o, q, [{ role, entity }], 'mandatory', {})), `${role} ${entity}`);
  };
  return { k, plat, water, line };
}
const deck = (id: string): any[] => [{ role: 'deck_end', entity: id, ordinal: 0 }, { role: 'deck_end', entity: id, ordinal: 1 }];
/** S4's record: bridge:1 built by way:1; bridge:2 a site. */
const s4 = (over: any = {}): any => ({
  bridges: [
    { id: 'bridge:1', state: 'built', way: 'way:1', deck: deck('bridge:1'), over: 'river', spanCm: 4000, lifecycle: GEN, ...(over.b1 ?? {}) },
    { id: 'bridge:2', state: 'site', way: null, deck: deck('bridge:2'), over: 'river', spanCm: 4000, lifecycle: GEN, ...(over.b2 ?? {}) },
  ],
  network: { ways: [{ id: 'way:1', bridge: 'bridge:1' }, { id: 'way:2', bridge: null }] },
});
const pass = (r: any): string => (r.builtWithSpan !== r.built || r.builtWayNamed !== r.built || r.sitesClear !== r.sites - r.built || r.wayOverWaterOffSpan > 0 ? 'FAIL' : 'pass');
const show = (r: any): string => `${pass(r)} span ${r.builtWithSpan}/${r.built} clear ${r.sitesClear}/${r.sites - r.built} off ${r.wayOverWaterOffSpan}`;
const W1 = [P(-6000, -5000), P(0, -5000), P(4000, -5000), P(9000, -5000)];
const cases: [string, 'pass' | 'FAIL', (m: any) => any][] = [
  ['A  a bridge whole, a site untouched', 'pass', (m) => { m.line('way', 'way:1', W1, 'S4'); return s4(); }],
  ['B1 the perimeter square across the deck (seed 297)', 'pass', (m) => { m.line('way', 'way:1', W1, 'S4'); m.line('district_bound', 'hinterland:1', [P(1500, -9000), P(1500, -1000)], 'S6'); return s4(); }],
  ['B2 the perimeter oblique across the deck', 'pass', (m) => { m.line('way', 'way:1', W1, 'S4'); m.line('district_bound', 'hinterland:1', [P(-1700, -9013), P(3307, -1009)], 'S6'); return s4(); }],
  ['B3 two district bounds across the deck', 'pass', (m) => { m.line('way', 'way:1', W1, 'S4'); m.line('district_bound', 'hinterland:1', [P(1500, -9000), P(1500, -1000)], 'S6'); m.line('district_bound', 'district:1', [P(2900, -9000), P(2900, -1000)], 'S6'); return s4(); }],
  ['C0 a bare vertex left on the deck (Q8: a refused batch left its split)', 'FAIL', (m) => {
    m.line('way', 'way:1', W1, 'S4');
    const p = m.k.plat(GROUND);
    let h = -1;
    for (let e = 0; e < 2 * p.slots.pair.top; e += 2) if (K.isHalfEdgeLive(p, e) && K.rowsOn(p, 'edge', e).some((r: number) => K.rowKey(p, r).role === 'way') && [0, 4000].includes(p.vertices.x[p.halfEdges.origin[e]]) && [0, 4000].includes(p.vertices.x[K.dest(p, e)])) h = e;
    const r = m.k.tx(spec(1, 'S5'), (o: any) => m.k.geom.splitThrough(o, h, P(1500, -5000)));
    if (!r.ok) throw new Error(`split: ${r.code} ${r.detail}`);
    return s4();
  }],
  ['C1 a wall across the deck', 'FAIL', (m) => { m.line('way', 'way:1', W1, 'S4'); m.line('wall', 'enceinte:1', [P(1500, -9000), P(1500, -1000)]); return s4(); }],
  ['C2 a wall strip line across the deck', 'FAIL', (m) => { m.line('way', 'way:1', W1, 'S4'); m.line('setback', 'enceinte:1', [P(1500, -9000), P(1500, -1000)]); return s4(); }],
  ['C3 a wall and the perimeter at one point of the deck', 'FAIL', (m) => { m.line('way', 'way:1', W1, 'S4'); m.line('wall', 'enceinte:1', [P(1500, -9000), P(1500, -1000)]); m.line('district_bound', 'hinterland:1', [P(1500, -9000), P(1500, -1000)], 'S6'); return s4(); }],
  ['C4 a second way over the deck', 'FAIL', (m) => { m.line('way', 'way:1', W1, 'S4'); m.line('way', 'way:9', [P(1500, -9000), P(1500, -1000)]); return s4(); }],
  ['C5 a district bound that carries a junction on the deck', 'FAIL', (m) => {
    m.line('way', 'way:1', W1, 'S4');
    const r = m.k.tx(spec(1, 'S6'), (o: any) => m.k.geom.insertChain(o, [P(1500, -9000), P(1500, -5000), P(1500, -1000)], [{ role: 'district_bound', entity: 'hinterland:1' }], 'mandatory', { pinned: [1], knots: [{ index: 1, role: 'junction', ordinal: 0, entity: 'junction:5' }] }));
    if (!r.ok) throw new Error(`knot: ${r.code} ${r.detail}`);
    return s4();
  }],
  ['D1 the bridge names another way', 'FAIL', (m) => { m.line('way', 'way:1', W1, 'S4'); return s4({ b1: { way: 'way:2' } }); }],
  ['D2 the built bridge recorded as a site', 'FAIL', (m) => { m.line('way', 'way:1', W1, 'S4'); return s4({ b1: { state: 'site', way: null } }); }],
  ['D3 a bent course beside the deck line (1 m off)', 'FAIL', (m) => { m.line('way', 'way:1', [P(-6000, -5000), P(0, -5000), P(2000, -4900), P(4000, -5000), P(9000, -5000)], 'S4'); return s4(); }],
  ['D4 the way stops in mid-river', 'FAIL', (m) => { m.line('way', 'way:1', [P(-6000, -5000), P(0, -5000), P(2000, -5000)], 'S4'); return s4(); }],
  ['E1 a grown street ends on the unused site (seed 290)', 'pass', (m) => { m.line('way', 'way:1', W1, 'S4'); m.line('way', 'way:39', [P(-6000, 5000), P(0, 5000)]); return s4(); }],
  ['E2 a grown street ends 20 cm from the site: drawn onto it', 'pass', (m) => { m.line('way', 'way:1', W1, 'S4'); m.line('way', 'way:39', [P(-6000, 5020), P(0, 5020)]); return s4(); }],
  ['E3 grown streets end on both banks of the site', 'pass', (m) => { m.line('way', 'way:1', W1, 'S4'); m.line('way', 'way:39', [P(-6000, 5000), P(0, 5000)]); m.line('way', 'way:40', [P(9000, 5000), P(4000, 5000)]); return s4(); }],
  ['F1 a grown street crosses at the site, no bridge built', 'FAIL', (m) => { m.line('way', 'way:1', W1, 'S4'); m.line('way', 'way:39', [P(-6000, 5000), P(0, 5000), P(4000, 5000), P(9000, 5000)]); return s4(); }],
  ['F2 a main route of S4 ends on the unused site', 'FAIL', (m) => { m.line('way', 'way:1', W1, 'S4'); m.line('way', 'way:2', [P(-6000, 5000), P(0, 5000)], 'S4'); return s4(); }],
  ['F3 a grown street swims the river off every site', 'FAIL', (m) => { m.line('way', 'way:1', W1, 'S4'); m.line('way', 'way:39', [P(-6000, 1000), P(9000, 1000)]); return s4(); }],
];
let wrong = 0;
for (const [label, want, f] of cases) {
  const m = build();
  let s: any;
  try { s = f(m); } catch (e) { console.log(`${label}: could not be laid: ${String(e).slice(0, 160)}`); wrong += 1; continue; }
  const p = m.k.plat(GROUND);
  const today = R.bridgeReceipt(m.k, p, m.water, s);
  const next = Q.bridgeReceipt(m.k, p, m.water, s);
  const good = pass(next) === want;
  if (!good) wrong += 1;
  console.log(`${good ? 'ok ' : 'BAD'} ${label} | today ${show(today)} | proposed ${show(next)} | want ${want}`);
}
console.log(`${String(cases.length)} cases, ${String(wrong)} wrong`);
