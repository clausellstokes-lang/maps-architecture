// One town, S1 to S5 (S6 and S8 are handed nothing), today's edge or the rounded one: one JSON line a town.
// usage: node --conditions=plat-source --import tsx town.mts <kind> <seeds> <radius m | 0> <out file> [tag] [stopAfterS3]
import { FLAT_BLUEPRINT, RIVER_BLUEPRINT, createRegistry, registerBase, run, baseArena, type BaseBlueprint } from '@plat/layout';
import { stageText, type Plat } from '@plat/kernel';
import { appendFileSync } from 'node:fs';
import { coarseRiverStrategy } from '../src/site/compose.ts';
import { RELIEF_60, RELIEF_3000, riverOn } from '../src/site/fixtures.ts';
import { groundOf, heightAt } from '../../packages/layout/src/enceinte/course.ts';
import { cmp } from './cmp.ts'; import { layCourse } from '../../packages/layout/src/enceinte/course.ts';
const KEY = { layer: 'ground', part: 0 } as const;
const [kind, seedsText, rText, outFile, tag = '', only = ''] = process.argv.slice(2);
type Q = { x: number; y: number };
const area2 = (r: Q[]): number => r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a.x * b.y - b.x * a.y; }, 0);
(globalThis as any).__C ??= JSON.parse(process.env.C ?? '{"pull":"turn","mu":1,"nu":1,"cap":1}');
const seeds = seedsText.split(',').flatMap((s) => { const [a, b] = s.split('-').map(Number); return b === undefined ? [a] : Array.from({ length: b - a + 1 }, (_, i) => a + i); });
const r = Number(rText);
if (r > 0) (globalThis as any).__ROUND = Math.round(r * 100);
for (const kv of tag.split(',')) { const [k, v] = kv.split('='); if (v !== undefined) (globalThis as any)['__' + k] = Number(v); }
const base: BaseBlueprint = kind === 'river' ? RIVER_BLUEPRINT : kind === 'flat' ? FLAT_BLUEPRINT : kind.startsWith('hill') ? { ...riverOn({ ...RELIEF_3000, primitives: [{ ...(RELIEF_3000 as any).primitives[0], heightM: Number(kind.slice(4)) }] } as any) } : { ...riverOn(kind.startsWith('relief-60') ? RELIEF_60 : RELIEF_3000), ...(kind.endsWith('c') ? { river: 'coarse' } : {}) };
for (const seed of seeds) {
  (globalThis as any).__SPAWN = []; (globalThis as any).__CLOG = []; (globalThis as any).__S6G = undefined; (globalThis as any).__DIA = []; const nud: any[] = []; (globalThis as any).__CHOOK = process.env.NUDGE ? (inp: any, a: any) => { if (!a.line) return; const gk = new Set(inp.streets.map((g: any) => `${g.at.x},${g.at.y}`)); const row: any = { d: [] }; for (let q = 1; q <= 3; q++) { let h = q * 7919; const J = () => { h = (h * 1103515245 + 12345) % 2147483648; return ((h >> 16) % 3) - 1; }; const t = performance.now(); const b: any = layCourse({ ...inp, edge: inp.edge.map((p: any) => (!process.env.ALLPTS && gk.has(`${p.x},${p.y}`) ? p : { x: p.x + J(), y: p.y + J() })) }); row.ms = Math.round(performance.now() - t); row.d.push(b.line ? cmp(a.line, b.line) : { ref: b.why }); } nud.push(row); } : undefined; if (process.env.C) (globalThis as any).__C = JSON.parse(process.env.C); (globalThis as any).__F = JSON.parse(process.env.FORM ?? '{"engine":"exact"}');
  const t0 = performance.now(); const ms: Record<string, number> = {}; const log: any[] = [];
  let last: any = null; const seen: Record<string, any> = {};
  try {
    const registry = createRegistry(); registerBase(registry); if (kind.endsWith('c')) registry.river.set('coarse', coarseRiverStrategy({} as never));
    const stages = registry.products.get('base')?.stages ?? [];
    stages.forEach((s: any, i) => {
      const id = stageText(s.id);
      if (((globalThis as any).__FULL === undefined && ((id === 'S6' && (globalThis as any).__SIX === undefined) || id === 'S8')) || (only === 's3' && id !== 'S1' && id !== 'S2' && id !== 'S3' && id !== 'S0')) stages[i] = { ...s, inputsOf: () => null } as never;
      else { const f = s.run; stages[i] = { ...s, run: (inp: any, ctx: any) => { const a = performance.now(); try { const o = f(inp, ctx); if (!o.ok) log.push(`${id} ${o.code} ${String(o.detail).slice(0, 220)}`); return o; } finally { ms[id] = Math.round((ms[id] ?? 0) + performance.now() - a); last = inp; seen[id] = inp; } } } as never; }
    });
    let model: any, report: any, thrown = '';
    try { ({ model, report } = run(registry, { ...base, ...((globalThis as any).__HA ? { walledHa: (globalThis as any).__HA } : {}), ...((globalThis as any).__FRAME ? { size: { ...base.size, areaHa: (globalThis as any).__FRAME } } : {}), seed } as never, { kind: 'all' }, { arenas: () => [baseArena(base)] }) as any); } catch (e) { thrown = String((e as Error).message).slice(0, 300); }
    if (model === undefined) { appendFileSync(outFile, JSON.stringify({ kind, seed, r, tag, thrown, ms, log }) + '\n'); console.log(kind, seed, r, 'THROWN', thrown); continue; }
    const p: Plat = model.kernel.plat(KEY);
    const get = (k: string): any => model.data.get(k as never);
    const xy = (v: number): [number, number] => [p.vertices.x[v], p.vertices.y[v]];
    const edges = (ref: any): number[][] => { const q = model.kernel.resolve(ref, KEY) as any; return q.view !== 'edges' ? [] : q.runs; };
    const walls: any[] = [];
    const gates = get('gates') ?? [];
    const gateAt = (g: any): number[] => { const out: number[] = []; for (const ref of g.banks ?? [{ role: 'gate', entity: g.id, ordinal: 0 }]) { const q = model.kernel.resolve(ref, KEY) as any; if (q.view === 'vertices') out.push(...q.vertices); } return out; };
    const primaries = (get('ways') ?? []).filter((w: any) => w.class === 'primary' || w.class === 'through');
    const lineOf = (w: any) => { const rs = edges(w.spine); const h = rs.flat(); if (h.length === 0) return { id: w.id, stage: w.growthStage, vs: [] as number[] }; const vs = h.map((x: number) => p.halfEdges.origin[x]); vs.push(p.halfEdges.origin[h[h.length - 1] ^ 1]); return { id: w.id, stage: w.growthStage, vs }; };
    const lines = primaries.map(lineOf); const all = (get('ways') ?? []).map(lineOf);
    const inside = (q: [number, number], w: [number, number][]): boolean => { let c = false; for (let i = 0, j = w.length - 1; i < w.length; j = i, i += 1) { const a = w[i], b = w[j]; if (a[1] > q[1] !== b[1] > q[1] && q[0] < ((b[0] - a[0]) * (q[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    for (const e of get('enceintes') ?? []) {
      const rv = edges(e.trace).flat().map((h: number) => p.halfEdges.origin[h]); const ring = rv.map(xy); const on = new Set(rv);
      const mine = gates.filter((g: any) => g.enceinte === e.id); const gv = new Set<number>(mine.flatMap(gateAt));
      let off = 0; const offAt: any[] = [];
      for (const l of all) { let side: boolean | null = null, lst = -1; for (const v of l.vs) { if (on.has(v)) { lst = v; continue; } const s = inside(xy(v), ring); if (side !== null && s !== side && lst >= 0 && !gv.has(lst)) { off += 1; offAt.push([l.id, l.stage, ...xy(lst)]); } side = s; } }
      walls.push({ stage: e.stage, ring, main: mine.filter((g: any) => g.kind === 'main').flatMap(gateAt).map(xy), water: mine.filter((g: any) => g.kind !== 'main').map((g: any) => gateAt(g).map(xy)), off, offAt });
    }
    const g = get('s5.growth'); const s3 = get('s3.slice') ?? g?.slice;
    const st = (g?.stages ?? []).map((s: any) => { const b = s.boundary; return { k: s.k, walled: s.walled, n: s.count.n, short: s.short, picks: s.picks.map((q: any) => Math.round(q.bearingCdeg / 100)), pickN: s.picks.map((q: any) => q.alternatives.length), crossings: s.crossings.map((c: any) => Math.round(c.bearingCdeg / 100)), roads: s.roads.map((q: any) => ({ id: q.way.id, pick: Math.round(q.pick.bearingCdeg / 100) })), unserved: s.unserved.map((q: any) => q.why), outline: b?.set.outline.map((q: Q) => [q.x, q.y]), rings: b?.set.rings, passes: b?.set.smoothPasses, landHa: b ? +(b.landCm2 / 1e10 * 100).toFixed(2) / 1 : null, selHa: b ? b.set.landCm2 / 1e8 : null, askHa: b ? b.askedCm2 / 1e8 : null, capped: b?.capped }; });
    if (g) { const hh = heightAt(g.slice.site.terrain); const wr = g.slice.lattice.costs.water.faces.map((f: any) => ({ ring: f })); const Qs = (l: any[]) => { const q = l.map((a: any) => ({ x: a[0], y: a[1] })); return area2(q) < 0 ? q.reverse() : q; }; for (const w of walls) { const e = st.find((x: any) => x.k === w.stage)?.outline; w.g = groundOf(Qs(w.ring), hh, wr); w.ge = e ? groundOf(Qs(e), hh, wr) : null; } }
    const water = (g?.slice.lattice.costs.water.faces ?? []).map((f: Q[]) => f.map((q) => [q.x, q.y]));

    const ringsOf = (ref: any, L: number): any[] => { const q = model.kernel.resolve(ref, KEY) as any; const fs: number[] = q.faces ?? []; const nx = (h: number): number => { let g = p.halfEdges.next[h]; let c = 0; while (p.halfEdges.level[g >> 1] > L && c++ < 999) g = p.halfEdges.next[g ^ 1]; return g; }; return fs.map((fc: number) => { const h0 = (p.faces as any)[L].outer[fc]; const out: [number, number][] = []; let h = h0; let n = 0; do { out.push(xy(p.halfEdges.origin[h])); h = nx(h); n += 1; } while (h !== h0 && n < 9000); return out; }); };
    const six = (globalThis as any).__SIX === undefined && (globalThis as any).__FULL === undefined ? undefined : { g: (globalThis as any).__S6G, warn: (report?.warnings ?? []).map((w: any) => [w.code ?? String(w).slice(0, 80), w.count]).slice(0, 12), dis: (get('districts') ?? []).map((d: any) => ({ id: d.id, kind: d.kind, stage: d.growthStage, rings: ringsOf(d.faces, 1) })) };
    const full = (globalThis as any).__FULL !== 9 ? undefined : { keys: Object.keys(p.faces), dis: (get('districts') ?? []).map((d: any) => ({ id: d.id, kind: d.kind, stage: d.growthStage, fabric: d.fabric, rings: ringsOf(d.faces, 1) })), blocks: (() => { const own = new Map<number, string>(); for (const d of get('districts') ?? []) for (const f of (model.kernel.resolve(d.faces, KEY) as any).faces ?? []) own.set(f, d.id); const F2 = (p.faces as any)[2]; const out: any[] = []; const nx = (h: number): number => { let g = p.halfEdges.next[h]; let c = 0; while (p.halfEdges.level[g >> 1] > 2 && c++ < 999) g = p.halfEdges.next[g ^ 1]; return g; }; for (let f = 0; f < F2.outer.length; f += 1) { const h0 = F2.outer[f]; const d = own.get(F2.parent[f]); if (d === undefined || F2.kind[f] === 65535 || h0 < 0 || p.halfEdges.origin[h0] < 0) continue; const ring: [number, number][] = []; let h = h0, n = 0; do { ring.push(xy(p.halfEdges.origin[h])); h = nx(h); n += 1; } while (h !== h0 && n < 9000); out.push({ d, int: String(F2.kind[f]), rings: [ring] }); } return out; })(), allways: (get('ways') ?? []).map((w: any) => { const l = lineOf(w); return { c: w.class, s: w.growthStage, pts: l.vs.map(xy) }; }) };
    { const sl = get('s3.slice') ?? g?.slice; if (sl && (globalThis as any).__DBGM) { const inn = sl.gates.map((q: any) => sl.routes.find((z: any) => z.ordinal === q.ordinal).nodes.slice(0, q.routeIndex + 1)); inn.forEach((a: number[], i: number) => inn.slice(0, i).forEach((b: number[], j: number) => { const S = new Set(b); const f = a.map((n) => (S.has(n) ? 1 : 0)).join(''); if (/1/.test(f)) console.log('PAIR', j, i, a.length, b.length, f); })); } }
    const inf: any = (globalThis as any).__FULL === undefined ? undefined : get('infill') ?? get('s8.infill');
    const s8 = inf === undefined ? undefined : { lanes: (get('lanes') ?? []).map((w: any) => { const l = lineOf(w); return l.vs.map(xy); }), refused: inf.report.refused, blocks: inf.blockFaces.map((b: any) => ({ how: b.how, parts: b.seeds.length, kerb: b.kerb.map((q: Q) => [q.x, q.y]) })), dis: inf.report.districts.map((d: any) => ({ id: d.district, blocks: d.blocks, res: d.residueAreaCm2, built: d.builtAreaCm2, cut: d.workCut.length, warn: d.warnings })) };
    const rec = { s8, six, t4: (globalThis as any).__T4, net: (get('ways') ?? []).map((w: any) => { const l = lineOf(w); return { c: w.class, s: w.growthStage, pts: l.vs.map(xy) }; }), full, cap: (get('s5')?.capacity ?? []).map((q: any) => ({ k: q.k, top: q.topUp, short: q.shortfallCm2, land: q.check?.landCm2, built: q.check?.builtCm2 })), grown: (get('ways') ?? []).filter((w: any) => (w.growthStage ?? 1) === 3 && w.class !== 'primary').length, c1: (globalThis as any).__C1, frame: g?.slice.site.frameRing.map((q: Q) => [q.x, q.y]), rep: { kernel: JSON.parse(JSON.stringify(report?.kernel ?? null)), unserved: (report?.unserved ?? []).length }, dia: process.env.DIA ? (globalThis as any).__DIA : undefined, rungs: (g?.stages ?? []).map((s: any) => (s.k === 1 ? get('s3.commit')?.traced : s.trace?.traced)?.report.rungs.map((q: any) => q.rung + ':' + (q.held ? 'held' : q.why)).join(' ')), nud, clog: (globalThis as any).__CLOG, ter: g ? undefined : undefined, cands: (globalThis as any).__SPAWN, ways0: (get('ways') ?? []).length, kind, seed, r, tag, ms, log, walls, stages: st, ways: lines.map((l: any) => ({ id: l.id, stage: l.stage, pts: l.vs.map(xy) })), water, centre: g ? [g.slice.site.centre.x, g.slice.site.centre.y] : null, s3: g ? { rungs: g.slice.report.gateRungs.length, dropped: g.slice.report.gatesDropped, unserved: g.slice.report.unserved.length } : null, failures: (report?.failures ?? []).length, warnings: (report?.warnings ?? []).length };
    appendFileSync(outFile, JSON.stringify(rec) + '\n');
    console.log(kind, seed, r, tag, `${((performance.now() - t0) / 1000).toFixed(1)}s`, JSON.stringify(ms), 'walls', walls.map((w) => `${w.main.length}+${w.water.length} off${w.off}`).join(' '), log.join('|'));
  } catch (err) { appendFileSync(outFile, JSON.stringify({ kind, seed, r, tag, thrown: String((err as Error).stack).slice(0, 500), ms, log }) + '\n'); console.log(kind, seed, r, 'PROBE', String((err as Error).stack).slice(0, 500)); }
}
