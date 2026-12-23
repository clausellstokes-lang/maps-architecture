// Angle 1: what the first picture would show on the outer wall. S1, S3, S4 and S5 at CITY (S6 and S8 stay in the order and are handed nothing).
// Per wall: length, how much of it runs along a bank, how much has another part of itself close by, the roads that cross it, and whether each crossing is a gate.
import { writeFileSync } from 'node:fs';
import { FLAT_BLUEPRINT, RIVER_BLUEPRINT, createRegistry, registerBase, run, baseArena, wayWidthCm, type BaseBlueprint } from '@plat/layout';
import { faceRings, stageText, pointOf, dest, type Plat } from '@plat/kernel';
const KEY = { layer: 'ground', part: 0 } as const;
const [kind, seedsText] = process.argv.slice(2);
type Q = { x: number; y: number };
const segD = (p: Q, a: Q, b: Q): number => { const dx = b.x - a.x, dy = b.y - a.y; const l = dx * dx + dy * dy; let t = l === 0 ? 0 : ((p.x - a.x) * dx + (p.y - a.y) * dy) / l; t = Math.max(0, Math.min(1, t)); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
const inside = (p: Q, w: readonly Q[]): boolean => { let c = false; for (let i = 0, j = w.length - 1; i < w.length; j = i, i += 1) { const a = w[i], b = w[j]; if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) c = !c; } return c; };
for (const seed of seedsText.split(',').map(Number)) {
  const base: BaseBlueprint = kind === 'river' ? RIVER_BLUEPRINT : FLAT_BLUEPRINT;
  const t = performance.now();
  const registry = createRegistry();
  registerBase(registry);
  const stages = registry.products.get('base')?.stages ?? [];
  for (const s of ['S6', 'S8']) { const i = stages.findIndex((x) => stageText(x.id) === s); if (i >= 0) stages[i] = { ...stages[i], inputsOf: () => null } as never; }
  const { model } = run(registry, { ...base, seed } as never, { kind: 'all' }, { arenas: () => [baseArena(base)] });
  const p: Plat = model.kernel.plat(KEY);
  const get = <T,>(k: string): T => model.data.get(k as never) as T;
  const xy = (v: number): Q => ({ x: p.vertices.x[v], y: p.vertices.y[v] });
  const vsOf = (ref: any): number[][] => { const r = model.kernel.resolve(ref, KEY) as any; return r.view !== 'edges' ? [] : r.runs.map((h: number[]) => { const o = h.map((e) => p.halfEdges.origin[e]); const last = pointOf(p, dest(p, h[h.length - 1])) as Q; let v = -1; for (let i = 0; i < p.slots.vertex.top; i += 1) if (p.vertices.x[i] === last.x && p.vertices.y[i] === last.y && (p.vertices.flags[i] & 8) === 0) { v = i; break; } o.push(v); return o; }); };
  const banks: Q[][] = [];
  for (const b of (get<any>('water')?.bodies ?? []) as any[]) { const r = model.kernel.resolve(b.face, KEY) as any; if (r.view === 'faces') for (const f of r.faces) for (const ring of faceRings(p, r.level, f)) banks.push(ring as Q[]); }
  const bankD = (q: Q): number => { let m = Infinity; for (const ring of banks) for (let i = 0; i < ring.length; i += 1) m = Math.min(m, segD(q, ring[i], ring[(i + 1) % ring.length])); return m; };
  const gates = (get<any[]>('gates') ?? []);
  const gateAt = new Map<string, string>();
  for (const g of gates) { const refs = g.banks ?? [{ role: 'gate', entity: g.id, ordinal: 0 }]; for (const ref of refs) { const r = model.kernel.resolve(ref, KEY) as any; if (r.view === 'vertices') for (const v of r.vertices) gateAt.set(`${xy(v).x},${xy(v).y}`, `${g.id}${g.kind === 'water' ? ' water' : ''}`); } }
  const ways = get<any[]>('ways') ?? [];
  const lines = ways.map((w) => ({ id: w.id, cls: w.class, w: wayWidthCm(w), runs: vsOf(w.spine) }));
  const out: any[] = [];
  const marks: { q: Q; ok: boolean }[] = [];
  for (const e of get<any[]>('enceintes') ?? []) {
    const runs = vsOf(e.trace);
    const ring = (runs[0] ?? []).map(xy);
    if (ring.length > 1 && ring[0].x === ring[ring.length - 1].x && ring[0].y === ring[ring.length - 1].y) ring.pop();
    const onWall = new Set((runs[0] ?? []).map((v) => v));
    const cum = [0]; for (let i = 0; i < ring.length; i += 1) { const a = ring[i], b = ring[(i + 1) % ring.length]; cum.push(cum[i] + Math.hypot(b.x - a.x, b.y - a.y)); }
    const L = cum[cum.length - 1];
    let along = 0, twin = 0;
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length], len = cum[i + 1] - cum[i], m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      if (banks.length > 0 && bankD(m) < 500) along += len;
      const s = (cum[i] + cum[i + 1]) / 2; let near = Infinity;
      ring.forEach((c, j) => { const u = (cum[j] + cum[j + 1]) / 2; const gap = Math.min(Math.abs(u - s), L - Math.abs(u - s)); if (gap > 20_000) near = Math.min(near, segD(m, c, ring[(j + 1) % ring.length])); });
      if (near < 8_000) twin += len;
    });
    const crossings: { way: string; cls: string; at: string; gate: string | null; m: number }[] = [];
    let shared = 0;
    for (const w of lines) for (const r of w.runs) {
      let side: boolean | null = null, last = -1, dist = 0;
      r.forEach((v, i) => {
        if (i > 0) { const a = xy(r[i - 1]), b = xy(v); dist += Math.hypot(b.x - a.x, b.y - a.y); if (onWall.has(v) && onWall.has(r[i - 1])) shared += Math.hypot(b.x - a.x, b.y - a.y); }
        if (onWall.has(v)) { last = v; return; }
        const s = inside(xy(v), ring);
        if (side !== null && s !== side && last >= 0) { const q = xy(last); const g = gateAt.get(`${q.x},${q.y}`) ?? null; crossings.push({ way: w.id, cls: w.cls, at: `${q.x},${q.y}`, gate: g, m: Math.round(dist / 100) }); marks.push({ q, ok: g !== null }); }
        else if (side !== null && s !== side) crossings.push({ way: w.id, cls: w.cls, at: 'no vertex on the wall', gate: null, m: Math.round(dist / 100) });
        side = s;
      });
    }
    const byWay = new Map<string, number>(); for (const c of crossings) byWay.set(c.way, (byWay.get(c.way) ?? 0) + 1);
    const pts = crossings.filter((c) => c.at !== 'no vertex on the wall').map((c) => { const [x, y] = c.at.split(',').map(Number); return { x, y }; });
    const gaps: number[] = []; pts.forEach((a, i) => { let m = Infinity; pts.forEach((b, j) => { if (i !== j) m = Math.min(m, Math.hypot(a.x - b.x, a.y - b.y)); }); gaps.push(Math.round(m / 100)); });
    out.push({ wall: e.id, stage: e.stage, runs: runs.length, lengthM: Math.round(L / 100), alongBankM: Math.round(along / 100), ownOtherSideWithin80M: Math.round(twin / 100), gates: gates.filter((g) => g.enceinte === e.id).length, waterGates: gates.filter((g) => g.enceinte === e.id && g.kind === 'water').length,
      roadCrossings: crossings.length, crossingsWithoutGate: crossings.filter((c) => c.gate === null).length, without: crossings.filter((c) => c.gate === null).slice(0, 6), waysCrossingTwice: [...byWay].filter(([, n]) => n > 1).map(([w, n]) => `${w} x${n}`), nearestTwoCrossingsM: gaps.sort((a, b) => a - b).slice(0, 4), roadOnWallM: Math.round(shared / 100) });
  }
  console.log(JSON.stringify({ kind, seed, s: +((performance.now() - t) / 1000).toFixed(1), refusals: [...model.refusals].map(([k, v]) => `${k} ${v.code}`), gatesTotal: gates.length, gateVertices: gateAt.size, walls: out }, null, 1));
  writeFileSync(`/home/user/maps-scratch/m1review/pic/walls-${kind}-${seed}.json`, JSON.stringify({ gates: [...gateAt], marks }));
}
