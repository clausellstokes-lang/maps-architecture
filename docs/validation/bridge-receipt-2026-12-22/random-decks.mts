// The proposed reading on random decks (random bearing, 8 to 90 m long), the crossing lines laid by the kernel's own
// insertion: district bounds alone keep the span whole, a wall breaks it. node ... random.mts <n>
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
const root = '/home/user/wt-now/plat';
const at = (p: string): string => pathToFileURL(join(root, p)).href;
const K: any = await import(at('packages/kernel/src/index.ts'));
const R: any = await import(at('bench/src/site/receipts.ts'));
const Q: any = await import(pathToFileURL('/home/user/maps-scratch/q258/proof/receipts-patched.ts').href);
const GROUND = { layer: 'ground', part: 0 };
const P = (x: number, y: number): any => ({ x: Math.round(x), y: Math.round(y) });
const GEN = { existence: 'generated', flags: { locked: false, pinned: false, edited: false, assigned: false }, since: { epoch: 0, seq: 0 } };
const spec = (level: number, st: string): any => ({ key: GROUND, level, ops: [], expect: [], onFail: 'reject', batch: { kind: 'stage', stage: K.STAGES[st] }, stage: K.STAGES[st], rederivesFrom: K.STAGES[st], workLimit: 100_000_000 });
let s = 258;
const rnd = (): number => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
const N = Number(process.argv[2] ?? 300);
const tally: any = { whole: [0, 0], bounds: [0, 0], wall: [0, 0], refused: 0, atEnd: 0, todayFailsBounds: 0, maxOff: 0, pieces: {} };
const bad: any[] = [];
const pass = (r: any): boolean => !(r.builtWithSpan !== r.built || r.builtWayNamed !== r.built || r.sitesClear !== r.sites - r.built || r.wayOverWaterOffSpan > 0);
for (let n = 0; n < N; n += 1) {
  const plat = K.createPlat(GROUND, { widthCm: 120_000, heightCm: 120_000, aspect: 1, marginShare: 0.3 });
  K.attachIndex(plat, { gridCellCm: 5000 });
  const k = K.createKernel(new Map([[GROUND, plat]]), { spineWidths: () => null });
  const th = rnd() * Math.PI * 2;
  const L = 800 + rnd() * 8200;
  const c = { x: (rnd() - 0.5) * 20_000, y: (rnd() - 0.5) * 20_000 };
  const u = { x: Math.cos(th), y: Math.sin(th) };
  const v = { x: -u.y, y: u.x };
  const a = P(c.x - u.x * L / 2, c.y - u.y * L / 2);
  const z = P(c.x + u.x * L / 2, c.y + u.y * L / 2);
  const H = 12_000;
  const q = (o: any, h: number): any => P(o.x + v.x * h, o.y + v.y * h);
  const ring = [q(a, -H), q(z, -H), z, q(z, H), q(a, H), a];
  const must = (r: any): boolean => r.ok;
  if (!must(k.tx(spec(0, 'S1'), (o: any) => k.geom.insertChain(o, [P(-58_000, -58_000), P(58_000, -58_000), P(58_000, 58_000), P(-58_000, 58_000)], [{ role: 'margin', entity: 'terrain:1' }], 'mandatory', { closed: true })))) throw new Error('ring');
  const okRiver = must(k.tx(spec(0, 'S1'), (o: any) => {
    const i = k.geom.insertChain(o, ring, [{ role: 'shore', entity: 'river:1' }, { role: 'bank', entity: 'river:1' }], 'mandatory', { closed: true, knots: [{ index: 2, role: 'deck_end', ordinal: 1, entity: 'bridge:1' }, { index: 5, role: 'deck_end', ordinal: 0, entity: 'bridge:1' }], pinned: [2, 5] });
    if (!i.ok) return i;
    const loc = k.geom.pointLocate(GROUND, 0, P(c.x + v.x * 4000, c.y + v.y * 4000));
    return k.geom.setOwner(o, [loc.face], 'river:1');
  }));
  if (!okRiver) { tally.refused += 1; continue; }
  const water = { bodies: [{ id: 'river:1', kind: 'river', face: { owner: 'river:1', level: 0 }, shore: { role: 'shore', entity: 'river:1' }, lifecycle: GEN }], bridges: [] as any[] };
  const lay = (role: string, entity: string, pts: any[], st: string): boolean => must(k.tx(spec(1, st), (o: any) => k.geom.insertChain(o, pts, [{ role, entity }], 'mandatory', {})));
  const far = 9000;
  if (!lay('way', 'way:1', [P(a.x - u.x * far, a.y - u.y * far), a, z, P(z.x + u.x * far, z.y + u.y * far)], 'S4')) { tally.refused += 1; continue; }
  const s4 = { bridges: [{ id: 'bridge:1', state: 'built', way: 'way:1', deck: [{ role: 'deck_end', entity: 'bridge:1', ordinal: 0 }, { role: 'deck_end', entity: 'bridge:1', ordinal: 1 }] }], network: { ways: [{ id: 'way:1', bridge: 'bridge:1' }] } };
  const read = (): [any, any] => { const p = k.plat(GROUND); return [R.bridgeReceipt(k, p, water, s4), Q.bridgeReceipt(k, p, water, s4)]; };
  const [t0, p0] = read();
  tally.whole[pass(p0) && pass(t0) ? 0 : 1] += 1;
  if (!pass(p0) || !pass(t0)) bad.push({ n, a, z, t0, p0 });
  // one to three district bounds across the deck, each at its own bearing (25 to 155 degrees off the deck)
  const m = 1 + Math.floor(rnd() * 3);
  let laid = 0;
  for (let i = 0; i < m; i += 1) {
    const f = rnd();
    const g = (25 + rnd() * 130) * Math.PI / 180;
    const d = { x: u.x * Math.cos(g) - u.y * Math.sin(g), y: u.x * Math.sin(g) + u.y * Math.cos(g) };
    const x = { x: a.x + f * (z.x - a.x), y: a.y + f * (z.y - a.y) };
    if (lay('district_bound', `district:${String(i)}`, [P(x.x - d.x * 700, x.y - d.y * 700), P(x.x + d.x * 700, x.y + d.y * 700)], 'S6')) laid += 1;
  }
  const [t1, p1] = read();
  {
    const p = k.plat(GROUND);
    const Ld = Math.hypot(z.x - a.x, z.y - a.y);
    for (const e of Q.edgesWithProof(p, 'way')) for (const w of [e.a, e.b]) {
      const t = ((w.x - a.x) * (z.x - a.x) + (w.y - a.y) * (z.y - a.y)) / Ld;
      if (t > 0 && t < Ld) tally.maxOff = Math.max(tally.maxOff, Math.abs((w.x - a.x) * (z.y - a.y) - (w.y - a.y) * (z.x - a.x)) / Ld);
    }
  }
  if (pass(t1)) tally.atEnd += 1; else tally.todayFailsBounds += 1;
  tally.bounds[pass(p1) ? 0 : 1] += 1;
  tally.pieces[String(t1.wayOverWaterOffSpan)] = (tally.pieces[String(t1.wayOverWaterOffSpan)] ?? 0) + 1;
  if (!pass(p1)) bad.push({ n, a, z, laid, t1, p1 });
  // a wall across what is left
  const f = 0.2 + 0.6 * rnd();
  const x = { x: a.x + f * (z.x - a.x), y: a.y + f * (z.y - a.y) };
  if (lay('wall', 'enceinte:1', [P(x.x - v.x * 700, x.y - v.y * 700), P(x.x + v.x * 700, x.y + v.y * 700)], 'S5')) {
    const [, p2] = read();
    tally.wall[pass(p2) ? 1 : 0] += 1;
    if (pass(p2)) bad.push({ n, a, z, wall: true, p2 });
  }
}
console.log(JSON.stringify(tally));
console.log(bad.length, 'bad', JSON.stringify(bad.slice(0, 4)).slice(0, 1200));
