// S1 to S4 of one town a file (S5, S6, S8 are handed nothing), with what round M0-c-01 S21 counts. usage (in plat/bench):
// node --conditions=plat-source --import tsx fr/s21.mts <out folder> <jobs file> <me> <of>     a job a line: "<kind> <seed> [frame ha:walled ha]" or "made <seed> <bearing>"
import "./pre.mts";
import { FLAT_BLUEPRINT, RIVER_BLUEPRINT, createRegistry, registerBase, run, baseArena, flatFixture, s3Slice, type BaseBlueprint } from '@plat/layout';
import { stageText, type Plat } from '@plat/kernel';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { coarseRiverStrategy } from '../src/site/compose.ts';
import { RELIEF_60, RELIEF_3000, riverOn } from '../src/site/fixtures.ts';
type Q = { x: number; y: number };
const KEY = { layer: 'ground', part: 0 } as const;
for (const kv of (process.env.T ?? '').split(',')) { const [k, v] = kv.split('='); if (v !== undefined) (globalThis as any)['__' + k] = Number(v); }
const [out, jobs, me, of] = process.argv.slice(2);
const list = readFileSync(jobs, 'utf8').split('\n').filter((l) => l.trim() !== '');
const H = (v: unknown): string => createHash('sha256').update(typeof v === 'string' ? v : JSON.stringify(v, (_, x) => (ArrayBuffer.isView(x) ? [...(x as any)] : typeof x === 'bigint' ? String(x) : x === Infinity ? 'inf' : x))).digest('hex').slice(0, 16);
const seg = (p: Q, a: Q, b: Q): number => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy || 1; let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
const inR = (p: Q, r: readonly Q[]): boolean => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i, i += 1) if (r[i].y > p.y !== r[j].y > p.y && p.x < ((r[j].x - r[i].x) * (p.y - r[i].y)) / (r[j].y - r[i].y) + r[i].x) c = !c; return c; };
const xy = (p: Q): number[] => [p.x, p.y];
export function facts(s: any): any {
  const sel = s.levelSet.selected as Uint8Array; const pts = s.lattice.points; const faces = s.lattice.costs.water.faces as Q[][];
  const corners = s.plaza.ring.map((p: Q) => { let d = Infinity, wet = false; for (const f of faces) { if (inR(p, f)) wet = true; f.forEach((a, i) => (d = Math.min(d, seg(p, a, f[(i + 1) % f.length])))); } return d === Infinity ? null : Math.round(wet ? -d : d); });
  const back = s.gates.map((g: any) => { const r = s.routes.find((q: any) => q.ordinal === g.ordinal); let n = 0; for (let k = g.routeIndex + 1; k < r.nodes.length; k += 1) n += sel[r.nodes[k]]; let x = 0; for (let k = 1; k < r.nodes.length; k += 1) x += sel[r.nodes[k]] !== sel[r.nodes[k - 1]] ? 1 : 0; return [g.ordinal, n, x]; });
  const outline = s.levelSet.outline as Q[]; let near26 = 0, least = Infinity; outline.forEach((a, i) => { const b = outline[(i + 1) % outline.length]; let hit = false; for (const f of faces) for (const c of f) { if (Math.min(a.x, b.x) - 3000 > c.x || Math.max(a.x, b.x) + 3000 < c.x || Math.min(a.y, b.y) - 3000 > c.y || Math.max(a.y, b.y) + 3000 < c.y) continue; const d = seg(c, a, b); least = Math.min(least, d); if (d <= 26) hit = true; } if (hit) near26 += 1; });
  const bank = s.bank, later = s.bankLater; const over = (b: any): number => (b === null ? -1 : s.routes.filter((r: any) => r.nodes.some((v: number) => b.own[v] === 0 && s.lattice.water[v] === 0)).length);
  return { plaza: s.plaza.ring.map(xy), corners, n: s.n, gates: s.gates.map((g: any) => ({ o: g.ordinal, at: xy(g.at) })), picks: s.picks.map((p: any) => ({ o: p.ordinal, at: xy(p.at), ranked: p.ranked.length })), rep: { ...s.report, nearCm: undefined }, nearCm: s.report.nearCm, back, near26, leastCorner: least === Infinity ? null : Math.round(least), bounded: bank !== null, boundedLater: later !== null, overFirst: over(bank), overLater: over(later),
    routes: s.routes.map((r: any) => ({ o: r.ordinal, attach: r.attachIndex, pick: r.pickAt, pts: r.nodes.map((v: number) => xy(pts[v])) })), outline: outline.map(xy), stagesHa: s.site.land.stagesHa, regimes: s.site.land.regimes, limitM: s.site.land.riverLimitM, water: faces.map((f) => f.map(xy)), decks: s.lattice.costs.water.decks.map((d: any) => [d.id, xy(d.a), xy(d.b)]), centre: xy(s.site.centre), frame: s.site.frameRing.map(xy) };
}
const digest = (s: any): string => { const { river: _r, ...rep } = s.report; const l = s.levelSet; return H([s.n, s.plaza, s.picks, s.routes, s.solvedRoutes.map((r: any) => r.nodes), s.field.T, s.lattice.points, s.threshold, [l.t, l.selected, l.filled, l.landCm2, l.contour, l.contourEdges, l.rings, l.outline, l.smoothPasses], s.gates, s.gateSites, s.destinations, rep]); };
const HIGH = 400_000;
function made(seed: number, deg: number): any {
  const t = (deg * Math.PI) / 180; const R = (x: number, y: number): any => ({ x: Math.round(x * Math.cos(t) - y * Math.sin(t)), y: Math.round(x * Math.sin(t) + y * Math.cos(t)) });
  return flatFixture(seed, { frameAreaHa: 900, walledHa: 100, rings: { walls: 1, riverLimitM: 20, between: false }, water: { faces: [[R(15_000, -HIGH), R(21_000, -HIGH), R(21_000, HIGH), R(15_000, HIGH)]], decks: [{ id: 'bridge:0', a: R(15_000, 0), b: R(21_000, 0) }] } } as any);
}
export const madeSite = made;
if (list.length > 0) for (let j = Number(me); j < list.length; j += Number(of)) for (const V of [0, 1]) { (globalThis as any).__ALL = V; (globalThis as any).__decks = null;
  const [kind, seedT, ha] = list[j].trim().split(/\s+/); const seed = Number(seedT); const file = `${out}/${V === 1 ? 'all' : 'one'}/${kind}-${seedT}${ha === undefined ? '' : '-' + ha.replace(':', 'x')}.json`;
  if (existsSync(file)) continue;
  const t0 = performance.now(); let rec: any = { kind, seed, ha: ha ?? null }; const ms: any = {}; const log: string[] = [];
  try {
    if (kind === 'made') { const s: any = s3Slice(made(seed, Number(ha))); rec = { ...rec, ...facts(s), d3: digest(s) }; }
    else {
      const base0: BaseBlueprint = kind === 'river' ? RIVER_BLUEPRINT : kind === 'flat' ? FLAT_BLUEPRINT : { ...riverOn(kind.startsWith('relief-60') ? RELIEF_60 : RELIEF_3000), ...(kind.endsWith('c') ? { river: 'coarse' } : {}) };
      const HA = (ha ?? '').split(':').map(Number); const base: any = HA.length === 2 ? { ...base0, size: { ...base0.size, areaHa: HA[0] }, walledHa: HA[1] } : base0;
      const registry = createRegistry(); registerBase(registry); if (kind.endsWith('c')) registry.river.set('coarse', coarseRiverStrategy({} as never));
      const stages = registry.products.get('base')?.stages ?? [];
      stages.forEach((s: any, i) => { const id = stageText(s.id); if (!['S0', 'S1', 'S3', 'S4'].includes(id)) stages[i] = { ...s, inputsOf: () => null } as never; else { const f = s.run; stages[i] = { ...s, run: (inp: any, ctx: any) => { const a = performance.now(); const o = f(inp, ctx); if (!o.ok) log.push(`${id} ${o.code} ${String(o.detail).slice(0, 220)}`); ms[id] = Math.round(performance.now() - a); return o; } } as never; } });
      const { model, report } = run(registry, { ...base, seed } as never, { kind: 'all' }, { arenas: () => [baseArena(base)] }) as any;
      const get = (k: string): any => model.data.get(k as never); const p: Plat = model.kernel.plat(KEY); const at = (v: number): number[] => [p.vertices.x[v], p.vertices.y[v]];
      const edges = (ref: any): number[] => { const q = model.kernel.resolve(ref, KEY) as any; return q.view !== 'edges' ? [] : q.runs.flat(); };
      const s = get('s3.slice'); const s4 = get('s4'); if (s !== undefined) rec = { ...rec, ...facts(s), d3: digest(s) };
      const lineOf = (w: any): number[][] => { const h = edges(w.spine); return h.length === 0 ? [] : [...h.map((x) => at(p.halfEdges.origin[x])), at(p.halfEdges.origin[h[h.length - 1] ^ 1])]; };
      rec.net = (get('ways') ?? []).map((w: any) => ({ id: w.id, c: w.class, s: w.growthStage, b: w.bridge ?? undefined, pts: lineOf(w) }));
      const gs = get('gates') ?? []; const gateAt = (g: any): number[][] => (g.banks ?? [{ role: 'gate', entity: g.id, ordinal: 0 }]).flatMap((r: any) => { const q = model.kernel.resolve(r, KEY) as any; return q.view === 'vertices' ? q.vertices.map(at) : []; });
      rec.walls = (get('enceintes') ?? []).map((e: any) => ({ stage: e.stage, ring: edges(e.trace).map((h) => at(p.halfEdges.origin[h])), main: gs.filter((g: any) => g.enceinte === e.id && g.kind === 'main').flatMap(gateAt), water: gs.filter((g: any) => g.enceinte === e.id && g.kind !== 'main').map(gateAt) }));
      const rings = (get('reservations') ?? []).length; rec.res = rings; const r4 = s4?.report; rec.s4 = r4 === undefined ? null : { unserved: r4.unserved, rungs: r4.rungs.length, folds: r4.folds.length, offGate: r4.offGate, unsmoothed: r4.unsmoothed, belowRadius: r4.belowRadius };
      rec.stages = [{ k: 1, outline: rec.outline }]; rec.bugs = (report?.bugs ?? []).map((b: any) => `${b.stage} ${b.cls}`); rec.failures = (report?.failures ?? []).length;
      rec.d4 = H([p.vertices.x, p.vertices.y, p.halfEdges.origin, p.halfEdges.next, r4 ?? null, rec.net, rec.walls]);
    }
  } catch (e) { rec.thrown = String((e as Error).stack).slice(0, 600); }
  rec.decks = (globalThis as any).__decks; rec.ms = ms; rec.log = log; rec.sec = Math.round((performance.now() - t0) / 100) / 10;
  writeFileSync(file + '.new', JSON.stringify(rec) + '\n'); renameSync(file + '.new', file);
  console.log(list[j], rec.sec, JSON.stringify(ms), log.join('|'), rec.thrown ?? '');
}
