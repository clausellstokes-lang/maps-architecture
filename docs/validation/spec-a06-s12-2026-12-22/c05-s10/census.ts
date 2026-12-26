// census of S5: one JSON file a run. args: <out dir> <family> <seed> ...
import { createHash } from 'node:crypto';
import { existsSync, renameSync, writeFileSync } from 'node:fs';
import { ok, outgoing, rowKey, rowsOn, stageText, type Kernel } from '@plat/kernel';
import { baseArena, createRegistry, FLAT_BLUEPRINT, flatFixture, registerBase, RIVER_BLUEPRINT, run } from '../src/index.js';
import { wayLines, type GrowthState } from '../src/growth/index.js';
import { runS5 } from '../src/growth/capacity.js';
import { RELIEF_60, riverOn } from '../../../bench/src/site/fixtures.ts';
import { baseRun, GROUND, roleEdges, SMALL, strayArms } from '../test/growth/s5cd/support.js';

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
const d2 = (p: any, a: any, b: any): number => {
  const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy;
  const t = l === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l));
  return (a.x + t * dx - p.x) ** 2 + (a.y + t * dy - p.y) ** 2;
};
const inside = (ring: any[], q: any): boolean => {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const a = ring[i], b = ring[j];
    if (a.y > q.y !== b.y > q.y && q.x < ((b.x - a.x) * (q.y - a.y)) / (b.y - a.y) + a.x) c = !c;
  }
  return c;
};
const ringSegs = (r: any[]): [any, any][] => r.map((a, i) => [a, r[(i + 1) % r.length]]);

function read(k: Kernel, state: GrowthState, s5: any): any {
  const p = k.plat(GROUND);
  const pt = (v: number): string => `${String(p.vertices.x[v])},${String(p.vertices.y[v])}`;
  const waysAt = (v: number): string[] => outgoing(p, v as never).flatMap((h) => rowsOn(p, 'edge', h).map((r) => rowKey(p, r))).filter((r) => r.role === 'way').map((r) => r.entity);
  const lines = Object.fromEntries(wayLines(k, state.ways.map((w) => w.id), GROUND).map((l) => [l.way, l.runs.map((r) => r.points.map((q) => `${String(q.x)},${String(q.y)}`).join(' '))]));
  const junctions = state.junctions.map((j) => { const r = k.resolve(j.vertex, GROUND); return [j.id, j.kind, j.arms.join(' '), r.view === 'vertices' ? r.vertices.map(pt).join(' ') : r.view]; });
  const recs = [...s5.growth.map((g: any) => [g, null]), ...s5.capacity.flatMap((c: any) => (c.rim === null ? [] : [[c.rim, c.rimPrune]]))].map((x: any) => x[0]);
  const signs: string[] = [];
  const setback = [...roleEdges(p, 'setback').values()].flat();
  for (const g of recs) {
    const st = state.stages[g.k - 1];
    const edge = st.walled || st.boundary === null ? [] : ringSegs(st.boundary.set.outline as any);
    const lakes = [...state.slice.lattice.costs.water.faces.flatMap((r: any) => ringSegs(r)), ...ringSegs(state.slice.plaza.ring as any)];
    for (const s of g.streets) {
      if (s.provisional || s.way.provisional) signs.push(`g ${s.way.id}`);
      for (const q of s.points.slice(1, -1)) for (const [n, l] of [['edge', edge], ['setback', setback], ['ring', lakes]] as const) for (const [a, b] of l) if (d2(q, a, b) < 1) signs.push(`d ${s.way.id} ${n} ${String(q.x)},${String(q.y)} ${Math.sqrt(d2(q, a, b)).toFixed(3)}`);
    }
    if (g.intermediates.W_END_UNMARKED) signs.push(`a stage ${String(g.k)}: ${g.streets.filter((s: any) => s.way.to.kind === 'bearing').map((s: any) => s.way.id).join(' ')}`);
  }
  for (const j of state.junctions) {
    const r = k.resolve(j.vertex, GROUND);
    if (r.view !== 'vertices' || r.vertices.length !== 1) continue;
    const w = waysAt(r.vertices[0]);
    const n = (a: string): number => w.filter((x) => x === a).length;
    if (j.kind === 'X' && j.arms.length === 2 && j.arms.some((a) => n(a) < 2)) signs.push(`e ${j.id} ${j.arms.join(' ')}`);
    if (j.kind === 'end' && j.arms.length === 1) {
      const rows = rowsOn(p, 'vertex', r.vertices[0]).map((x) => rowKey(p, x).entity);
      const joined = state.junctions.filter((x) => rows.includes(x.id) && x.arms.includes(j.arms[0])).flatMap((x) => x.arms);
      const o = w.filter((x) => !joined.includes(x));
      if (o.length > 0) signs.push(`f ${j.id} ${j.arms[0]} with ${[...new Set(o)].join(' ')}`);
    }
  }
  // the last stage's grown streets outside the outline and the last wall by more than 5 m, in metres
  const last = state.stages[state.stages.length - 1];
  let out = 0;
  if (!last.walled && last.boundary !== null) {
    const rings = [last.boundary.set.outline as any, ...state.stages.filter((s) => s.wall !== null).slice(-1).map((s) => s.wall as any)];
    const segs = rings.flatMap(ringSegs);
    for (const g of recs) if (g.k === last.k) for (const s of g.streets) for (const run of lines[s.way.id] ?? []) {
      const pts = run.split(' ').map((q: string) => { const [x, y] = q.split(','); return { x: Number(x), y: Number(y) }; });
      for (let i = 1; i < pts.length; i += 1) {
        const L = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y), n = Math.max(1, Math.ceil(L / 100));
        for (let m = 0; m < n; m += 1) {
          const t = (m + 0.5) / n, q = { x: pts[i - 1].x + t * (pts[i].x - pts[i - 1].x), y: pts[i - 1].y + t * (pts[i].y - pts[i - 1].y) };
          if (!rings.some((r) => inside(r, q)) && segs.every(([a, b]) => d2(q, a, b) > 250_000)) out += L / n;
        }
      }
    }
  }
  return {
    s5: sha(s5), lines, junctions, signs, outsideM: Math.round(out / 100), stray: strayArms(state),
    streets: recs.map((g: any) => g.streets.map((s: any) => [s.way.id, s.way.class, s.ends, s.meets, s.provisional, s.points.map((q: any) => `${String(q.x)},${String(q.y)}`).join(' ')])),
    refused: [recs.map((g: any) => g.refused), recs.map((g: any) => g.batchRefused ?? null), s5.prune.map((q: any) => q.refused), s5.capacity.map((c: any) => c.rimPrune?.refused ?? null)],
    intermediates: recs.map((g: any) => g.intermediates),
    rungs: recs.map((g: any) => g.rungs.map((r: any) => `${r.rung} ${r.code ?? r.counter}`)),
    trimmed: [...s5.prune, ...s5.capacity.flatMap((c: any) => (c.rimPrune === null || c.rimPrune === undefined ? [] : [c.rimPrune]))].map((q: any) => [q.k, q.trimmed, q.pruned]),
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
function fixture(fx: any, seed: number, rim = false): any {
  const grow = (demandOf?: any): any => {
    const b = baseRun(flatFixture(seed, fx));
    const g = runS5({ slice: b.slice, commit: b.commit, s4: b.s4, kernel: b.k }, demandOf === undefined ? {} : { demandOf });
    if (!g.ok) throw new Error(`S5 refused ${g.code}`);
    return [b, g.value];
  };
  let [b, r] = grow();
  if (rim) { const bandsCm2 = r.capacity[2].check.landByBand.map((l: number) => l * 4); [b, r] = grow((k: number) => (k === 3 ? { bandsCm2 } : undefined)); }
  return read(b.k, r.state, { growth: r.growth, prune: r.prune, capacity: r.capacity });
}
const FAM: Record<string, (s: number) => any> = {
  relief: (s) => town(riverOn(RELIEF_60 as any), s, 'S5'),
  flat: (s) => town(FLAT_BLUEPRINT, s, 'S5'), river: (s) => town(RIVER_BLUEPRINT, s, 'S5'),
  flat6: (s) => town(FLAT_BLUEPRINT, s, 'S6'), river6: (s) => town(RIVER_BLUEPRINT, s, 'S6'),
  flat8: (s) => town(FLAT_BLUEPRINT, s, 'S8'), river8: (s) => town(RIVER_BLUEPRINT, s, 'S8'),
  plain: (s) => fixture({}, s), ha900: (s) => fixture({ frameAreaHa: 900 }, s), small: (s) => fixture({ frameAreaHa: 400, walledHa: 60 }, s), rim: (s) => fixture(SMALL, s, true),
};
const [out, ...jobs] = process.argv.slice(2);
for (const job of jobs) {
  const [f, n] = job.split(':');
  const file = `${out}/${f}-${n}.json`;
  if (existsSync(file)) continue;
  const t = Date.now();
  let r: any;
  try { r = FAM[f](Number(n)); } catch (e) { r = { error: String((e as Error).message).slice(0, 400) }; }
  r.sec = (Date.now() - t) / 1000;
  writeFileSync(`${file}.tmp`, JSON.stringify(r));
  renameSync(`${file}.tmp`, file);
  console.log(job, r.sec, r.error ?? '', r.roots?.S5 ?? r.s5, (r.signs ?? []).join('; '));
}
