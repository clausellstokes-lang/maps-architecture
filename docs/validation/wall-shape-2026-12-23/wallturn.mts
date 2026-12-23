// How sharply does a town's wall turn? S1, S3 (and S4, S5 with `all`) at CITY. For each wall ring: its corners seen with arms of 25 m,
// split into gate / elsewhere and outward / inward; how often it turns back and forth (total turning / 360); how much longer it is than its hull.
import { FLAT_BLUEPRINT, RIVER_BLUEPRINT, createRegistry, registerBase, run, baseArena, type BaseBlueprint } from '@plat/layout';
import { stageText, type Plat } from '@plat/kernel';
import { appendFileSync } from 'node:fs';
const KEY = { layer: 'ground', part: 0 } as const;
const [kind, seedsText, mode, outFile] = process.argv.slice(2);
type Q = { x: number; y: number };
const ARM = 2500;
const area2 = (r: readonly Q[]): number => { let s = 0; r.forEach((a, i) => { const b = r[(i + 1) % r.length]; s += a.x * b.y - b.x * a.y; }); return s; };
const peri = (r: readonly Q[]): number => r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + Math.hypot(b.x - a.x, b.y - a.y); }, 0);
const hull = (pts: readonly Q[]): Q[] => { const p = [...pts].sort((a, b) => a.x - b.x || a.y - b.y); const h: Q[] = []; for (const pass of [p, [...p].reverse()]) { const s = h.length; for (const q of pass) { while (h.length >= s + 2) { const a = h[h.length - 2], b = h[h.length - 1]; if ((b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x) <= 0) h.pop(); else break; } h.push(q); } h.pop(); } return h; };
const wrap = (d: number): number => { let x = d % 360; if (x > 180) x -= 360; if (x <= -180) x += 360; return x; };
export function measure(ringIn: readonly Q[], gates: readonly Q[]) {
  const ring = area2(ringIn) > 0 ? [...ringIn] : [...ringIn].reverse();
  const n = ring.length, cum = [0]; for (let i = 0; i < n; i += 1) cum.push(cum[i] + Math.hypot(ring[(i + 1) % n].x - ring[i].x, ring[(i + 1) % n].y - ring[i].y));
  const L = cum[n];
  const at = (s: number): Q => { let u = ((s % L) + L) % L; let i = 0; while (i < n - 1 && cum[i + 1] <= u) i += 1; const f = (u - cum[i]) / (cum[i + 1] - cum[i] || 1), a = ring[i], b = ring[(i + 1) % n]; return { x: a.x + f * (b.x - a.x), y: a.y + f * (b.y - a.y) }; };
  // at each vertex: the angle between the chords to the points 25 m back and 25 m ahead; + = the wall turns left on its ccw course = a corner pointing outward
  const turn = ring.map((v, i) => { const b = at(cum[i] - ARM), f = at(cum[i] + ARM); return wrap(((Math.atan2(f.y - v.y, f.x - v.x) - Math.atan2(v.y - b.y, v.x - b.x)) * 180) / Math.PI); });
  const nearGate = ring.map((v) => gates.some((g) => Math.hypot(g.x - v.x, g.y - v.y) < 1000));
  const peaks: { i: number; t: number; gate: boolean }[] = [];
  ring.forEach((_, i) => { for (let j = 0; j < n; j += 1) { if (j === i) continue; const d = Math.min(Math.abs(cum[i] - cum[j]), L - Math.abs(cum[i] - cum[j])); if (d < ARM && (Math.abs(turn[j]) > Math.abs(turn[i]) || (Math.abs(turn[j]) === Math.abs(turn[i]) && j < i))) return; } peaks.push({ i, t: turn[i], gate: nearGate[i] }); });
  const res: Q[] = []; const m = Math.max(8, Math.round(L / ARM)); for (let k = 0; k < m; k += 1) res.push(at((k * L) / m));
  let tot = 0; res.forEach((v, k) => { const a = res[(k + m - 1) % m], b = res[(k + 1) % m]; tot += Math.abs(wrap(((Math.atan2(b.y - v.y, b.x - v.x) - Math.atan2(v.y - a.y, v.x - a.x)) * 180) / Math.PI)); });
  const cnt = (f: (p: { t: number; gate: boolean }) => boolean): number => peaks.filter(f).length;
  const A = Math.abs(area2(ring)) / 2;
  return { m: Math.round(L / 100), verts: n, corners: peaks.length,
    out60: cnt((p) => p.t > 60), out90: cnt((p) => p.t > 90), out120: cnt((p) => p.t > 120), in60: cnt((p) => p.t < -60), in90: cnt((p) => p.t < -90),
    gateOut60: cnt((p) => p.gate && p.t > 60), gateOut90: cnt((p) => p.gate && p.t > 90), gates: gates.length,
    worstOut: Math.round(180 - Math.max(...peaks.map((p) => p.t))), worstIn: Math.round(180 + Math.min(...peaks.map((p) => p.t))),
    turning: +(tot / 360).toFixed(2), overHull: +(L / peri(hull(ring))).toFixed(3), overCircle: +(L / (2 * Math.sqrt(Math.PI * A))).toFixed(3) };
}
for (const seed of seedsText.split(',').map(Number)) {
  const base: BaseBlueprint = kind === 'river' ? RIVER_BLUEPRINT : FLAT_BLUEPRINT;
  const t = performance.now();
  try {
    const registry = createRegistry(); registerBase(registry);
    const stages = registry.products.get('base')?.stages ?? [];
    for (const s of mode === 'all' ? ['S6', 'S8'] : ['S5', 'S6', 'S8']) { const i = stages.findIndex((x) => stageText(x.id) === s); if (i >= 0) stages[i] = { ...stages[i], inputsOf: () => null } as never; }
    const { model } = run(registry, { ...base, seed } as never, { kind: 'all' }, { arenas: () => [baseArena(base)] });
    const p: Plat = model.kernel.plat(KEY);
    const get = <T,>(k: string): T => model.data.get(k as never) as T;
    const xy = (v: number): Q => ({ x: p.vertices.x[v], y: p.vertices.y[v] });
    const gates = get<any[]>('gates') ?? [];
    for (const e of get<any[]>('enceintes') ?? []) {
      const r = model.kernel.resolve(e.trace, KEY) as any; if (r.view !== 'edges') { appendFileSync(outFile, JSON.stringify({ kind, seed, wall: e.stage, view: r.view }) + '\n'); continue; }
      const ring = r.runs.flat().map((h: number) => xy(p.halfEdges.origin[h]));
      const gp: Q[] = []; for (const g of gates.filter((x) => x.enceinte === e.id)) for (const ref of g.banks ?? [{ role: 'gate', entity: g.id, ordinal: 0 }]) { const q = model.kernel.resolve(ref, KEY) as any; if (q.view === 'vertices') for (const v of q.vertices) gp.push(xy(v)); }
      appendFileSync(outFile, JSON.stringify({ kind, seed, wall: e.stage, runs: r.runs.length, ...measure(ring, gp) }) + '\n');
      appendFileSync(outFile + '.rings', JSON.stringify({ kind, seed, wall: e.stage, gates: gp, ring }) + '\n');
    }
    appendFileSync(outFile + '.log', `${kind} ${seed} ${((performance.now() - t) / 1000).toFixed(1)} s\n`);
  } catch (err) { appendFileSync(outFile + '.log', `${kind} ${seed} THROWN ${String((err as Error).message).slice(0, 240)}\n`); }
}
