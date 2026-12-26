// M0-c-05 S11, the trial's census of S1 to S5 (S10's census.ts with the reader of faults.ts): one JSON file a run.
// args: <out dir> <family>:<seed> ...
import { createHash } from 'node:crypto';
import { existsSync, renameSync, writeFileSync } from 'node:fs';
import { ok, stageText, type Kernel } from '@plat/kernel';
import { baseArena, createRegistry, FLAT_BLUEPRINT, flatFixture, registerBase, RIVER_BLUEPRINT, run } from '../src/index.js';
import { wayLines, type GrowthState } from '../src/growth/index.js';
import { runS5 } from '../src/growth/capacity.js';
import { RELIEF_60, riverOn } from '../../../bench/src/site/fixtures.ts';
import { baseRun, GROUND, roleEdges } from '../test/growth/s5cd/support.js';
import { faults } from './faults.js';

const hex = (h: any): string => [0, 1, 2, 3].map((i) => ((h[i] as number) >>> 0).toString(16).padStart(8, '0')).join('');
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

function read(k: Kernel, state: GrowthState, s5: any): any {
  const p = k.plat(GROUND);
  const pt = (v: number): string => `${String(p.vertices.x[v])},${String(p.vertices.y[v])}`;
  const lines = Object.fromEntries(wayLines(k, state.ways.map((w) => w.id), GROUND).map((l) => [l.way, l.runs.map((r) => r.points.map((q) => `${String(q.x)},${String(q.y)}`).join(' '))]));
  const junctions = state.junctions.map((j) => { const r = k.resolve(j.vertex, GROUND); return [j.id, j.kind, j.arms.join(' '), r.view === 'vertices' ? r.vertices.map(pt).join(' ') : r.view]; });
  const recs: any[] = [...s5.growth, ...s5.capacity.flatMap((c: any) => (c.rim === null ? [] : [c.rim]))];
  const last = state.stages[state.stages.length - 1];
  const lineSegs = [...['setback', 'wall'].flatMap((role) => [...roleEdges(p, role).values()].flat()), ...state.slice.lattice.costs.water.faces.flatMap((r: any) => ringSegs(r)), ...ringSegs(state.slice.plaza.ring as any), ...state.stages.flatMap((st) => (st.boundary === null || st.walled ? [] : ringSegs(st.boundary.set.outline as any)))];
  void last;
  const prunes = [...s5.prune, ...s5.capacity.flatMap((c: any) => (c.rimPrune === null || c.rimPrune === undefined ? [] : [c.rimPrune]))];
  const sum = (l: any[]): any => { const o: any = {}; for (const e of l) for (const [c, n] of Object.entries(e ?? {})) o[c] = (o[c] ?? 0) + (n as number); return o; };
  const rungs: any = {};
  for (const g of recs) for (const r of g.rungs) { const c = `${r.rung} ${r.code ?? r.counter}`; rungs[c] = (rungs[c] ?? 0) + 1; }
  return {
    s5: sha(s5), record: sha([s5, state.ways, state.junctions]), lines, junctions,
    faults: faults(k, state.ways, state.junctions, recs, lineSegs as any),
    streets: recs.map((g: any) => g.streets.map((q: any) => [q.way.id, q.way.class, q.ends, q.meets, q.points.map((x: any) => `${String(x.x)},${String(x.y)}`).join(' ')])),
    refused: { step: sum(recs.map((g) => g.refused)), batch: recs.flatMap((g) => (g.batchRefused === undefined ? [] : [g.batchRefused.code])), prune: sum(prunes.map((q) => q.refused)), rungs, intermediates: sum(recs.map((g) => g.intermediates)) },
    rejects: recs.flatMap((g: any) => g.rungs.filter((r: any) => r.rung === 'reject').map((r: any) => { const st = g.streets.find((q: any) => q.proposal === r.proposal); return `k${String(g.k)} p${String(r.proposal)} ${r.code} ${st === undefined ? 'no street' : `${st.way.id} at ${st.points.at(-1).x},${st.points.at(-1).y}`}`; })),
    pruned: prunes.map((q: any) => [q.k, q.trimmed.length, q.pruned.map((x: any) => `${x.way} ${String(Math.round(x.lengthCm))}`)]),
    steps: recs.map((g: any) => [g.steps.accepted, g.steps.rejected]),
  };
}

function town(bp: any, seed: number, upto: string): any {
  const registry = createRegistry();
  registerBase(registry);
  const product = registry.products.get('base') as any;
  for (let i = 0; i < product.stages.length; i += 1) {
    const st = product.stages[i];
    const name = stageText(st.id);
    if ((name === 'S6' && upto === 'S5') || (name === 'S8' && upto !== 'S8')) product.stages[i] = Object.freeze({ ...st, run: () => ok({}) });
  }
  const { model } = run(registry, { ...bp, seed }, { kind: 'all' }, { arenas: () => [baseArena(bp)] }) as any;
  const state = model.data.get('s5.growth'), s5 = model.data.get('s5');
  return { roots: Object.fromEntries([...model.stageRoots.entries()].map(([a, b]: any) => [a, hex(b)])), bugs: canon(model.report?.bugs ?? model.bugs ?? null), ...read(model.kernel, state, s5) };
}
function fixture(fx: any, seed: number): any {
  const b = baseRun(flatFixture(seed, fx));
  const g = runS5({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k });
  if (!g.ok) throw new Error(`S5 refused ${g.code}`);
  return read(b.k, g.value.state, { growth: g.value.growth, prune: g.value.prune, capacity: g.value.capacity });
}
const FAM: Record<string, (s: number) => any> = {
  relief: (s) => town(riverOn(RELIEF_60 as any), s, 'S5'),
  flat: (s) => town(FLAT_BLUEPRINT, s, 'S5'), river: (s) => town(RIVER_BLUEPRINT, s, 'S5'),
  flat6: (s) => town(FLAT_BLUEPRINT, s, 'S6'), river6: (s) => town(RIVER_BLUEPRINT, s, 'S6'), relief6: (s) => town(riverOn(RELIEF_60 as any), s, 'S6'),
  plain: (s) => fixture({}, s), ha900: (s) => fixture({ frameAreaHa: 900 }, s), small: (s) => fixture({ frameAreaHa: 400, walledHa: 60 }, s),
};
const [out, ...jobs] = process.argv.slice(2);
for (const job of jobs) {
  const [f, n] = job.split(':');
  const file = `${out}/${f}-${n}.json`;
  if (existsSync(file)) continue;
  const t = Date.now();
  (globalThis as any).s11seen = {};
  (globalThis as any).s11log = undefined;
  let r: any;
  try { r = FAM[f](Number(n)); } catch (e) { r = { error: String((e as Error).message).slice(0, 400) }; }
  r.seen = (globalThis as any).s11seen;
  r.log = (globalThis as any).s11log;
  r.sec = (Date.now() - t) / 1000;
  writeFileSync(`${file}.tmp`, JSON.stringify(r));
  renameSync(`${file}.tmp`, file);
  console.log(job, r.sec, r.error ?? '', r.roots?.S5 ?? r.s5);
}
