// M0-c-05 S12: one derivation a town, S5 read before its close (S11's prototype: the close is all that S12 adds) and after it, then S6 on the second.
// args: <out dir> <list file> <from> <to> [dump]; env CLOSE: the close's switches (default the prototype's own)
// A line of the list is GX's name of a town: `flat 1 area=240`, `river 3 rings=drawn`, `relief60 5 test=1`, `relief3000 100 rings=drawn coarse=1`.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { idOf, rowKey, rowsOn, faceRings, stageText, recomputeLevelDigest } from '@plat/kernel';
import { baseArena, createRegistry, FLAT_BLUEPRINT, registerBase, RIVER_BLUEPRINT, run, hydroCellsLimit } from '../src/index.js';
import { riverStrategy } from '@plat/site';
import { loadWorkLimits } from '@plat/tables';
import { wayLines } from '../src/growth/index.js';
import { faceGraph, s6Takes } from '../src/districts/faces.js';
import { faceInRing } from '../src/districts/seeds.js';
import { flatFixture } from '../src/index.js';
import { runS5 } from '../src/growth/capacity.js';
import { RELIEF_60 as BENCH60, riverOn } from '../../../bench/src/site/fixtures.ts';
import { closeStreets } from '../src/growth/capacity.js';
import { RELIEF_60, RELIEF_3000, testSized } from '../test/growth/s5ab/sitefix.js';
import { baseRun, roleEdges } from '../test/growth/s5cd/support.js';
import { faults } from './faults.js';

const GROUND: any = { layer: 'ground', part: 0 };
const canon = (v: any, seen: any[] = []): any => {
  if (v === null || typeof v !== 'object') return typeof v === 'bigint' ? String(v) : typeof v === 'function' ? undefined : v;
  if (seen.includes(v)) return '<cycle>';
  const s = [...seen, v];
  if (ArrayBuffer.isView(v)) return Array.from(v as any);
  if (v instanceof Map) return [...v.entries()].map((e) => canon(e, s));
  if (v instanceof Set) return [...v].map((e) => canon(e, s));
  if (Array.isArray(v)) return v.map((e) => canon(e, s));
  return Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k], s)]));
};
const sha = (v: any): string => createHash('sha256').update(JSON.stringify(canon(v))).digest('hex').slice(0, 16);
const ringSegs = (r: any[]): [any, any][] => r.map((a, i) => [a, r[(i + 1) % r.length]]);

function snap(k: any, state: any, s5: any): any {
  const p = k.plat(GROUND);
  const recs: any[] = [...s5.growth, ...s5.capacity.flatMap((c: any) => [c.rim, c.cut?.record].filter((x: any) => x !== null && x !== undefined))];
  const prunes = [...s5.prune, ...s5.capacity.flatMap((c: any) => [c.rimPrune, c.cut?.prune].filter((x: any) => x !== null && x !== undefined))];
  const lines = Object.fromEntries(wayLines(k, state.ways.map((w: any) => w.id), GROUND).map((l) => [l.way, l.runs.map((r) => r.points.map((q) => `${String(q.x)},${String(q.y)}`).join(' '))]));
  const pt = (v: number): string => `${String(p.vertices.x[v])},${String(p.vertices.y[v])}`;
  const junctions = state.junctions.map((j: any) => { const r = k.resolve(j.vertex, GROUND); return [j.id, j.kind, j.arms.join(' '), r.view === 'vertices' ? r.vertices.map(pt).join(' ') : r.view]; });
  const last = state.stages.filter((x: any) => x.wall !== null).at(-1)?.wall ?? null;
  const lineSegs = [...['setback', 'wall'].flatMap((role) => [...roleEdges(p, role).values()].flat()), ...state.slice.lattice.costs.water.faces.flatMap((r: any) => ringSegs(r)), ...ringSegs(state.slice.plaza.ring as any), ...state.stages.flatMap((st: any) => (st.boundary === null || st.walled ? [] : ringSegs(st.boundary.set.outline as any)))];
  const sum = (l: any[]): any => { const o: any = {}; for (const e of l) for (const [c, n] of Object.entries(e ?? {})) o[c] = (o[c] ?? 0) + (n as number); return o; };
  const rungs: any = {};
  for (const g of recs) for (const r of g.rungs) { const c = `${r.rung} ${r.code ?? r.counter}`; rungs[c] = (rungs[c] ?? 0) + 1; }
  const f = faults(k, state.ways, state.junctions, recs, lineSegs as any);
  return {
    record: sha([s5, state.ways, state.junctions]), arena5: sha([0, 1].map((l) => [...recomputeLevelDigest(p, l as any)])), lines, junctions, faults: f,
    refused: { step: sum(recs.map((g) => g.refused)), batch: recs.flatMap((g) => (g.batchRefused === undefined ? [] : [g.batchRefused.code])), prune: sum(prunes.map((q) => q.refused)), rungs, intermediates: sum(recs.map((g) => g.intermediates)) },
    rejects: recs.flatMap((g: any) => g.rungs.filter((r: any) => r.rung === 'reject').map((r: any) => `k${String(g.k)} p${String(r.proposal)} ${r.code}`)),
    cut: s5.capacity.flatMap((c: any) => (c.cut === undefined ? [] : [canon({ ...c.cut, record: c.cut.record?.streets.map((q: any) => [q.way.id, q.way.class, q.ends, q.meets, q.points.length]), prune: { pruned: c.cut.prune?.pruned } })])),
  };
}

let LAND: any;
export function town(name: string, dump = false): any {
  const [kind, seedText, ...rest] = name.trim().split(/\s+/);
  const opt: Record<string, string> = Object.fromEntries(rest.map((x) => x.split('=')));
  const FX: Record<string, any> = { plain: {}, ha900: { frameAreaHa: 900 }, small: { frameAreaHa: 400, walledHa: 60 } };
  if (FX[kind] !== undefined) {
    // S11's registered runs: S5 alone
    const G: any = globalThis;
    G.s12opt = { join: 0, cut: 0, far: 0, pair: 0 };
    const b = baseRun(flatFixture(Number(seedText), FX[kind]));
    const g = runS5({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k });
    if (!g.ok) throw new Error(`S5 refused ${g.code}`);
    const s5 = { growth: g.value.growth, prune: g.value.prune, capacity: g.value.capacity.slice() };
    const before = snap(b.k, g.value.state, s5);
    G.s12opt = JSON.parse(process.env['CLOSE'] ?? '{}');
    const cut = closeStreets(g.value.state);
    if (cut !== null) s5.capacity[s5.capacity.length - 1] = { ...s5.capacity[s5.capacity.length - 1], cut };
    return { name, bugs: [], closed: cut !== null, before, ...snap(b.k, g.value.state, s5), seen: {}, noS6: true };
  }
  const base: Record<string, any> = { flat: FLAT_BLUEPRINT, river: RIVER_BLUEPRINT, relief60: RELIEF_60, relief3000: RELIEF_3000, relief: riverOn(BENCH60 as any) };
  let bp: any = { ...base[kind] };
  if (opt.area !== undefined) bp.size = { ...bp.size, areaHa: Number(opt.area) };
  if (opt.walled !== undefined) bp.walledHa = Number(opt.walled);
  if (opt.test !== undefined) bp = testSized(bp);
  if (opt.south !== undefined) bp.site = { ...bp.site, river: { inflowBearingCdeg: 18000, mouth: 'none' } };
  if (opt.rings === 'drawn') bp.rings = 'drawn';
  const registry: any = createRegistry();
  registerBase(registry);
  if (opt.coarse !== undefined) {
    const wl = loadWorkLimits();
    registry.river.set('coarse', { rivers: (b: any, terrain: any, water: any, ctx: any, k: any) => riverStrategy({ hydroCoarsen: true, hydroCellsLimit: hydroCellsLimit(terrain, ctx.tables, ctx.rung.rung, wl) } as any).rivers(b, terrain, water, ctx, k) });
    bp.river = 'coarse';
  }
  const product = registry.products.get('base') as any;
  product.stages.splice(product.stages.findIndex((s: any) => stageText(s.id) === 'S8'), 1);
  const i5 = product.stages.findIndex((s: any) => stageText(s.id) === 'S5');
  const s5st = product.stages[i5];
  let ms5 = 0;
  let msClose = 0;
  const G: any = globalThis;
  G.s12log = [];
  let before: any = null;
  let closed = false;
  product.stages[i5] = Object.freeze({ ...s5st, run: (i: any, c: any) => {
    G.s12opt = { join: 0, cut: 0, far: 0, pair: 0 };
    const t = process.hrtime.bigint(); const r = s5st.run(i, c); ms5 = Number(process.hrtime.bigint() - t) / 1e6;
    if (!r.ok) return r;
    const st = r.value['s5.growth'];
    before = snap(c.kernel, st, r.value.s5);
    G.s12opt = JSON.parse(process.env['CLOSE'] ?? '{}');
    if (process.env['LANDS'] !== undefined) LAND = faceGraph(c.kernel.plat(GROUND), { ways: new Map(st.ways.map((w: any) => [w.id, w.class])), minBarrierClass: 'primary', perimeter: '', water: new Set(st.water.bodies.map((b: any) => b.id)) }).faces.map((q: any) => [q.key.join(), Math.round(q.areaCm2 / 1e6) / 100, q.owner]);
    const u = process.hrtime.bigint(); const cut = closeStreets(st); msClose = Number(process.hrtime.bigint() - u) / 1e6;
    closed = cut !== null;
    if (cut !== null) { const l = r.value.s5.capacity.length - 1; r.value.s5.capacity[l] = { ...r.value.s5.capacity[l], cut }; r.value.ways = st.ways.slice(); r.value.junctions = st.junctions.slice(); }
    return r; } });
  const { model, report } = run(registry, { ...bp, seed: Number(seedText) }, { kind: 'all' }, { arenas: () => [baseArena(bp)] }) as any;
  const bugs = (report?.bugs ?? model.report?.bugs ?? []).map((b: any) => `${String(b.stage)} ${String(b.cls ?? b.code ?? '')} ${String(b.detail ?? '').slice(0, 120)}`);
  const k = model.kernel, state = model.data.get('s5.growth'), s5 = model.data.get('s5'), s6 = model.data.get('s6');
  const p = k.plat(GROUND);
  const after = snap(k, state, s5);
  const out: any = { name, badParts: (G.s12bad ?? []).splice(0), landS5: LAND, ms5, msClose, closed, bugs, before: before.record === after.record && before.arena5 === after.arena5 ? { record: before.record, arena5: before.arena5, faults: before.faults } : before, ...after, seen: {} };
  if (s6 === undefined) return { ...out, noS6: true };
  // the coarse faces and the quarters, read after S6
  const last = state.stages.filter((x: any) => x.wall !== null).at(-1)?.wall ?? null;
  const hint = s6.hinterland;
  const g = faceGraph(p, { ways: new Map(state.ways.map((w: any) => [w.id, w.class])), minBarrierClass: 'primary', perimeter: hint, water: new Set((model.data.get('water')?.bodies ?? []).map((b: any) => b.id)) });
  const ids = new Set(s6.districts.map((d: any) => d.id));
  const byD = new Map<string, number>();
  const band = s6.report.bandHa;
  out.band = band; out.landHa = s6.report.landHa; out.nd = s6.report.nd; out.walls = state.stages.filter((x: any) => x.wall !== null).length; out.ribbon = state.stages[state.lastWithLand - 1]?.boundary?.ribbon === true;
  let landIn = 0;
  const faces: any[] = [];
  g.faces.forEach((q: any, i: number) => {
    if (q.owner === null || !ids.has(q.owner)) return;
    byD.set(q.owner, (byD.get(q.owner) ?? 0) + q.areaCm2);
    const inside = last !== null && faceInRing(g, i, last);
    if (inside) landIn += q.areaCm2;
    if (q.areaCm2 > band[1] * 1e8) faces.push({ ha: Math.round(q.areaCm2 / 1e6) / 100, inside, key: `${String(q.key[0])},${String(q.key[1])}`, at: [Math.round(q.centroid.x / 100), Math.round(q.centroid.y / 100)], owner: q.owner, ringsN: g.rings[i].length, i });
  });
  out.landIn = landIn / 1e8;
  if (process.env['LANDS'] !== undefined) out.landS6 = g.faces.map((q: any) => [q.key.join(), Math.round(q.areaCm2 / 1e6) / 100, q.owner]);
  const inD = new Map<string, boolean>();
  g.faces.forEach((q: any, i: number) => { if (ids.has(q.owner) && !inD.has(q.owner)) inD.set(q.owner, last !== null && faceInRing(g, i, last)); });
  out.quarters = [...byD].map(([d, a]) => [d, Math.round(a / 1e6) / 100, inD.get(d) ? 1 : 0]).sort((a: any, b: any) => b[1] - a[1]);
  out.faces = faces.map(({ i, ...x }) => x).sort((a, b) => b.ha - a.ha);
  if (dump) {
    const cls = new Map(state.ways.map((w: any) => [w.id, w.class]));
    const st = new Map<string, any>();
    const recs: any[] = [...s5.growth, ...s5.capacity.flatMap((c: any) => [c.rim, c.cut?.record].filter((x: any) => x !== null && x !== undefined))];
    for (const r of recs) for (const s of r.streets) st.set(s.way.id, s);
    out.dump = {
      log: G.s12log, wall: state.stages.filter((x: any) => x.wall !== null).map((x: any) => x.wall), plaza: state.slice.plaza.ring, water: state.slice.lattice.costs.water.faces, setback: [...roleEdges(p, 'setback').values()].flat(),
      gates: state.stages.flatMap((s: any) => s.gates.map((q: any) => q.id ?? '')),
      classes: Object.fromEntries(cls), streets: Object.fromEntries([...st].map(([w, s]) => [w, { ends: s.ends, meets: s.meets, parent: s.parent, stage: s.way.growthStage, to: s.way.to, prop: s.proposal }])),
      faces: faces.map(({ i, ...x }) => ({ ...x, rings: g.rings[i].map((r: any) => r.map((h: any) => { const a = p.halfEdges.origin[h] as number; const j = g.halfFace.get((h ^ 1) as any); return [p.vertices.x[a], p.vertices.y[a], j === i ? 1 : 0, rowsOn(p, 'edge', h).map((z: any) => rowKey(p, z)).filter((z: any) => z.role !== 'district_bound').map((z: any) => (z.role === 'way' ? `${z.entity}:${String(cls.get(z.entity))}` : z.role)).join('+')]; })) })),
    };
  }
  void idOf; void faceRings; void s6Takes;
  return out;
}

if (process.argv[1].endsWith('both.ts')) {
  const [out, list, from, to, dump] = process.argv.slice(2);
  const names = readFileSync(list, 'utf8').split('\n').filter((x) => x !== '').slice(Number(from), Number(to));
  let bad = 0;
  for (const name of names) {
    const file = `${out}/${name.replace(/[^A-Za-z0-9]+/g, '-')}.json`;
    if (existsSync(file)) continue;
    const t = Date.now();
    let r: any;
    try { r = town(name, dump === 'dump'); } catch (e) { r = { name, error: String((e as Error).stack).slice(0, 600) }; bad += 1; }
    r.sec = (Date.now() - t) / 1000;
    writeFileSync(`${file}.tmp`, JSON.stringify(r));
    renameSync(`${file}.tmp`, file);
    console.log(name, r.sec, Math.round(r.ms5 ?? 0), Math.round(r.msClose ?? 0), r.closed ? 'closed' : '', r.error ?? '', (r.faces ?? []).filter((x: any) => x.inside).map((x: any) => x.ha).join(' '));
  }
  console.log('done', from, to, 'errors', bad);
}
