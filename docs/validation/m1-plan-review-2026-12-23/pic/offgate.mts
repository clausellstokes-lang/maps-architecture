// Angle 1: how often does a main street cross the first wall beside its gate? S1, S3 and S4 at CITY (S5, S6, S8 are handed nothing).
import { FLAT_BLUEPRINT, RIVER_BLUEPRINT, createRegistry, registerBase, run, baseArena, type BaseBlueprint } from '@plat/layout';
import { stageText, type Plat } from '@plat/kernel';
const KEY = { layer: 'ground', part: 0 } as const;
const [kindsText, seedsText] = process.argv.slice(2);
type Q = { x: number; y: number };
const inside = (p: Q, w: readonly Q[]): boolean => { let c = false; for (let i = 0, j = w.length - 1; i < w.length; j = i, i += 1) { const a = w[i], b = w[j]; if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) c = !c; } return c; };
for (const kind of kindsText.split(',')) for (const seed of seedsText.split(',').map(Number)) {
  const base: BaseBlueprint = kind === 'river' ? RIVER_BLUEPRINT : FLAT_BLUEPRINT;
  const t = performance.now();
  try {
    const registry = createRegistry(); registerBase(registry);
    const stages = registry.products.get('base')?.stages ?? [];
    for (const s of ['S5', 'S6', 'S8']) { const i = stages.findIndex((x) => stageText(x.id) === s); if (i >= 0) stages[i] = { ...stages[i], inputsOf: () => null } as never; }
    const { model } = run(registry, { ...base, seed } as never, { kind: 'all' }, { arenas: () => [baseArena(base)] });
    const p: Plat = model.kernel.plat(KEY);
    const get = <T,>(k: string): T => model.data.get(k as never) as T;
    const xy = (v: number): Q => ({ x: p.vertices.x[v], y: p.vertices.y[v] });
    const edges = (ref: any): number[] => { const r = model.kernel.resolve(ref, KEY) as any; return r.view !== 'edges' ? [] : r.runs.flat(); };
    const e = get<any[]>('enceintes')[0];
    const he = edges(e.trace); const ringV = he.map((h) => p.halfEdges.origin[h]); const ring = ringV.map(xy); const onWall = new Set(ringV);
    const gates = get<any[]>('gates'); const gateV = new Map<number, string>();
    for (const g of gates) { const r = model.kernel.resolve({ role: 'gate', entity: g.id, ordinal: 0 }, KEY) as any; if (r.view === 'vertices') for (const v of r.vertices) gateV.set(v, g.id); }
    const spikes: Record<string, number> = {}; // the angle of the wall at each gate, in degrees (180 = straight)
    ringV.forEach((v, i) => { const id = gateV.get(v); if (id === undefined) return; const a = ring[(i + ring.length - 1) % ring.length], b = ring[i], c = ring[(i + 1) % ring.length]; const u = Math.atan2(a.y - b.y, a.x - b.x) - Math.atan2(c.y - b.y, c.x - b.x); let d = Math.abs((u * 180) / Math.PI) % 360; if (d > 180) d = 360 - d; spikes[id] = Math.round(d); });
    const off: string[] = [];
    for (const w of get<any[]>('ways')) {
      const h = edges(w.spine); if (h.length === 0) continue;
      const vs = h.map((x) => p.halfEdges.origin[x]); vs.push(p.halfEdges.origin[h[h.length - 1] ^ 1]);
      let side: boolean | null = null, last = -1;
      vs.forEach((v) => { if (onWall.has(v)) { last = v; return; } const s = inside(xy(v), ring); if (side !== null && s !== side && last >= 0 && !gateV.has(last)) { const q = xy(last); let m = Infinity, id = ''; for (const [gv, gid] of gateV) { const g = xy(gv); const d = Math.hypot(g.x - q.x, g.y - q.y); if (d < m) { m = d; id = gid; } } off.push(`${w.id} ${Math.round(m / 100)} m from ${id}`); } side = s; });
    }
    const report = get<any>('s4').report;
    console.log(JSON.stringify({ kind, seed, s: +((performance.now() - t) / 1000).toFixed(1), gates: gates.length, offGateInReport: report.offGate, crossingsBesideAGate: off, wallAngleAtGates: Object.values(spikes).sort((a, b) => a - b) }));
  } catch (err) { console.log(JSON.stringify({ kind, seed, thrown: String((err as Error).message).slice(0, 240) })); }
}
