// Where a wall crosses a river: how the wall comes to the crossing. One line a water gate: the width between the banks, the wall's turn
// over the whole crossing (heading of the ARM before bank 0 against the ARM after bank 1; + = outward), the turn at each bank, how far
// the crossing stands out beyond the straight line between the points ARM before and ARM after, and the angle to the river's course.
import { FLAT_BLUEPRINT, RIVER_BLUEPRINT, createRegistry, registerBase, run, baseArena } from '@plat/layout';
import { stageText, type Plat } from '@plat/kernel';
import { appendFileSync } from 'node:fs';
const KEY = { layer: 'ground', part: 0 } as const;
const [seedsText, outFile] = process.argv.slice(2);
type Q = { x: number; y: number };
const wrap = (d: number): number => { let x = d % 360; if (x > 180) x -= 360; if (x <= -180) x += 360; return x; };
const deg = (a: Q, b: Q): number => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
const area2 = (r: readonly Q[]): number => { let s = 0; r.forEach((a, i) => { const b = r[(i + 1) % r.length]; s += a.x * b.y - b.x * a.y; }); return s; };
for (const seed of seedsText.split(',').map(Number)) {
  const t = performance.now();
  try {
    const registry = createRegistry(); registerBase(registry);
    const stages = registry.products.get('base')?.stages ?? [];
    for (const s of ['S6', 'S8']) { const i = stages.findIndex((x) => stageText(x.id) === s); if (i >= 0) stages[i] = { ...stages[i], inputsOf: () => null } as never; }
    const { model } = run(registry, { ...RIVER_BLUEPRINT, seed } as never, { kind: 'all' }, { arenas: () => [baseArena(RIVER_BLUEPRINT)] });
    const p: Plat = model.kernel.plat(KEY);
    const get = <T,>(k: string): T => model.data.get(k as never) as T;
    const xy = (v: number): Q => ({ x: p.vertices.x[v], y: p.vertices.y[v] });
    // S4 hands on the main gates alone (backbone/stage.ts:390), so the first wall's water gates stand only in S3's commit (Q275).
    const listed = get<any[]>('gates') ?? [];
    const first = (get<any>('s3.commit')?.waterGates ?? []) as any[];
    const gates = [...listed, ...first.filter((g) => !listed.some((x) => x.id === g.id))];
    for (const e of get<any[]>('enceintes') ?? []) {
      const r = model.kernel.resolve(e.trace, KEY) as any; if (r.view !== 'edges') continue;
      let ring: Q[] = r.runs.flat().map((h: number) => xy(p.halfEdges.origin[h])); if (area2(ring) < 0) ring = ring.reverse();
      const n = ring.length, cum = [0]; for (let i = 0; i < n; i += 1) cum.push(cum[i] + Math.hypot(ring[(i + 1) % n].x - ring[i].x, ring[(i + 1) % n].y - ring[i].y));
      const L = cum[n];
      const at = (s: number): Q => { const u = ((s % L) + L) % L; let i = 0; while (i < n - 1 && cum[i + 1] <= u) i += 1; const f = (u - cum[i]) / (cum[i + 1] - cum[i] || 1), a = ring[i], b = ring[(i + 1) % n]; return { x: a.x + f * (b.x - a.x), y: a.y + f * (b.y - a.y) }; };
      const place = (q: Q): number => { let b = 0, d = Infinity; ring.forEach((v, i) => { const h = Math.hypot(v.x - q.x, v.y - q.y); if (h < d) { d = h; b = i; } }); return b; };
      for (const g of gates.filter((x) => x.enceinte === e.id && x.kind === 'water')) {
        const [i0, i1] = (g.banks as any[]).map((ref) => { const q = model.kernel.resolve(ref, KEY) as any; return q.view === 'vertices' ? place(xy(q.vertices?.[0] ?? q.runs?.[0]?.[0] ?? q.ids?.[0] ?? q.v?.[0])) : -1; });
        if (i0 < 0 || i1 < 0) { appendFileSync(outFile, JSON.stringify({ seed, wall: e.stage, gate: g.id, lost: true }) + '\n'); continue; }
        const [a, b] = (i0 + 1) % n === i1 ? [i0, i1] : [i1, i0];
        const A = ring[a], B = ring[b], w = Math.hypot(B.x - A.x, B.y - A.y);
        const row: any = { seed, wall: e.stage, gate: g.id, adjacent: (a + 1) % n === b, widthM: Math.round(w / 100) };
        for (const arm of [3500, 7000]) {
          const P = at(cum[a] - arm), N = at(cum[b] + arm);
          const dx = N.x - P.x, dy = N.y - P.y, D = Math.hypot(dx, dy);
          const off = (q: Q): number => ((dx * (q.y - P.y) - dy * (q.x - P.x)) / D) / 100; // + = left of the course = inside
          row[`arm${arm / 100}`] = { whole: Math.round(wrap(deg(B, N) - deg(P, A))), bank0: Math.round(wrap(deg(A, B) - deg(P, A))), bank1: Math.round(wrap(deg(B, N) - deg(A, B))), outM: +(-Math.min(off(A), off(B))).toFixed(1) };
        }
        appendFileSync(outFile, JSON.stringify(row) + '\n');
      }
    }
    appendFileSync(outFile + '.log', `river ${seed} ${((performance.now() - t) / 1000).toFixed(1)} s\n`);
  } catch (err) { appendFileSync(outFile + '.log', `river ${seed} THROWN ${String((err as Error).message).slice(0, 240)}\n`); }
}
