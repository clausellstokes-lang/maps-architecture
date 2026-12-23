// flow.mts <fixture> <config> <from> <to> <step> <tributaries 0|1|2> <out.jsonl>: S1 (3)'s rivers of a census town, stopped
// before the water polygons, and at each step of the half-width (> 1.3 times within one half-width of course) the ground's
// flow there: the river's accumulation before and after, and the largest arm that drains in between
import { spikeRegistry } from 'TREE/bench/src/site/compose.ts';
import { fixtureNamed } from 'TREE/bench/src/site/fixtures.ts';
import { run, baseArena } from 'TREE/packages/layout/src/index.ts';
import { cellIndexAt } from 'TREE/packages/site/src/hydro/course.ts';
import { downstream } from 'TREE/packages/site/src/hydro/d8.ts';
import { appendFileSync } from 'node:fs';
const [fixture, config, a, b, step, tribs, out] = process.argv.slice(2);
const bp0: any = fixtureNamed(fixture)!.blueprint;
const bearings = [{ inflowBearingCdeg: 0 }, { inflowBearingCdeg: 18000 }].slice(0, Number(tribs));
const bp1: any = bearings.length ? { ...bp0, site: { ...bp0.site, river: { ...bp0.site.river, tributaries: bearings } } } : bp0;
const bp: any = config === 'coarse' ? { ...bp1, river: 'coarse' } : bp1;
for (let seed = Number(a); seed < Number(b); seed += Number(step)) {
  const cap: any = { stageMs: new Map(), batches: [], commits: new Map(), terrainWarnings: [], river: null };
  const reg = spikeRegistry({ config: config as any }, cap);
  let water: any = null; let terrain: any = null; let why = '';
  for (const [name, s] of [...(reg.river as any).entries()]) (reg.river as any).set(name, { rivers(b0: any, t: any, ...x: any[]) { const r = s.rivers(b0, t, ...x); if (r.ok) { water = r.value; terrain = t; } else why = r.detail; throw new Error('STOP'); } });
  try { run(reg, { ...bp, seed } as any, { kind: 'all' } as any, { arenas: () => [baseArena(bp)] } as any); } catch (e) { if (!String(e).includes('STOP')) why = String(e); }
  const row: any = { f: fixture, c: config, s: seed, why, bodies: [], steps: [] };
  if (water) {
    const g = terrain.hydro; const acc = terrain.flowAccum; const dir = terrain.flowDir; const N = g.cols * g.rows;
    const down = (c: number): number => { return downstream({ ...terrain, grid: g, flowDir: dir } as any, c, c % g.cols, Math.floor(c / g.cols)); };
    const into: number[][] = Array.from({ length: N }, () => []);
    for (let c = 0; c < N; c += 1) { const d = down(c); if (d >= 0 && d !== c) into[d].push(c); }
    const mouths = water.bodies.slice(1).map((w: any) => w.course[w.course.length - 1]);
    row.bodies = water.bodies.map((w: any) => ({ id: w.id, flowTo: w.flowTo, course: w.course.map((p: any) => [p.x, p.y]), w: Array.from(w.widthProfile) }));
    water.bodies.forEach((w: any, bi: number) => {
      const h = Array.from(w.widthProfile as number[], (q) => q / 2); const arc = [0];
      for (let i = 1; i < h.length; i += 1) arc.push(arc[i - 1] + Math.hypot(w.course[i].x - w.course[i - 1].x, w.course[i].y - w.course[i - 1].y));
      const line: number[] = []; for (let c = cellIndexAt(g, w.course[0].x, w.course[0].y), n = 0; c >= 0 && n < N; c = down(c), n += 1) line.push(c);
      const at = new Map(line.map((c, k) => [c, k]));
      let j = 0; let cur: any = null; const found: any[] = [];
      for (let i = 1; i < h.length; i += 1) { while (arc[i] - arc[j] > h[j]) j += 1; const q = h[i] / h[j];
        if (q > 1.3) { if (cur && arc[i] - cur.last <= h[i]) { cur.last = arc[i]; if (q > cur.q) Object.assign(cur, { q, i, j }); } else found.push(cur = { q, i, j, last: arc[i] }); } }
      for (const s of found) {
        let ka = -1; for (let v = 0; v <= s.j; v += 1) ka = Math.max(ka, at.get(cellIndexAt(g, w.course[v].x, w.course[v].y)) ?? -1);
        let kb = ka; for (let v = s.j; v <= s.i; v += 1) kb = Math.max(kb, at.get(cellIndexAt(g, w.course[v].x, w.course[v].y)) ?? -1);
        let arm = -1; for (let k = ka + 1; k <= kb; k += 1) for (const c of into[line[k]]) if (!at.has(c) && (arm < 0 || acc[c] > acc[arm])) arm = c;
        const path: number[] = []; let len = 0; let end = arm; if (arm >= 0) for (;;) { if (path.length < 40) path.push(end); let n = -1; for (const c of into[end]) if (n < 0 || acc[c] > acc[n]) n = c; if (n < 0) break; end = n; len += 1; }
        const p = w.course[s.i]; const ex = end % g.cols; const ey = Math.floor(end / g.cols);
        row.steps.push({ body: bi, v: s.i, from: s.j, q: +s.q.toFixed(3), h0: h[s.j], h1: h[s.i], at: [p.x, p.y], arcM: Math.round(arc[s.i] / 100), before: acc[line[ka]], after: acc[line[kb]], arm: arm < 0 ? 0 : acc[arm], armM: Math.round(len * g.cellCm / 100), armFromBorder: arm >= 0 && (ex === 0 || ey === 0 || ex === g.cols - 1 || ey === g.rows - 1), cellM: g.cellCm / 100, armLine: [line[kb], ...path].map((c) => [g.originX + (c % g.cols + 0.5) * g.cellCm, g.originY + (Math.floor(c / g.cols) + 0.5) * g.cellCm]),
          mouthM: mouths.length ? Math.round(Math.min(...mouths.map((m: any) => Math.hypot(m.x - p.x, m.y - p.y))) / 100) : null });
      }
    });
  }
  appendFileSync(out, JSON.stringify(row) + '\n');
}
