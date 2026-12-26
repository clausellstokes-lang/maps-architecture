// one area: node ... one.ts <n> ...: its ways, seeds, streets, junctions, faults
import { made, runArea } from './areas.js';
import { wayLines } from '../src/growth/index.js';
const s = (l: any[]): string => l.map((q) => `${String(q.x ?? q[0])},${String(q.y ?? q[1])}`).join(' ');
for (const a of process.argv.slice(2)) {
  const n = Number(a), m = made(n);
  (globalThis as any).s11seen = {};
  const r = runArea(n);
  console.log(`== area ${a} ${m.walled ? 'walled' : `edge ${s(m.outline.slice(2))}`} seeds ${m.area.seeds.map((q: any) => `${q.way} ${s([q.at])} along ${q.along.x.toFixed(3)},${q.along.y.toFixed(3)} side ${String(q.side)}`).join(' | ')} max ${String(m.area.maxSegments)} bias ${String(m.area.rules.legality.bias)}`);
  for (const w of m.ways) console.log(`  ${w.id} ${w.cls} asked ${s(w.pts)}`);
  for (const l of wayLines(r.k, r.state.ways.map((w: any) => w.id), { layer: 'ground', part: 0 } as any)) if (l.way !== 'way:0') console.log(`  ${l.way} laid ${l.runs.map((q) => s(q.points)).join(' / ')}`);
  for (const t of r.rec.streets) console.log(`  street ${t.way.id} ${String(t.ends)} ${String(t.endVia)} meets ${String(t.meets)} asked ${s(t.points)} from ${JSON.stringify(t.way.from)} to ${JSON.stringify(t.way.to)}`);
  for (const j of r.state.junctions) { const q = r.k.resolve(j.vertex, { layer: 'ground', part: 0 }); const p = r.k.plat({ layer: 'ground', part: 0 }); console.log(`  ${j.id} ${j.kind} [${j.arms.join(' ')}] ${q.view === 'vertices' ? s(q.vertices.map((v: number) => [p.vertices.x[v], p.vertices.y[v]])) : q.view}`); }
  console.log('  codes', JSON.stringify(r.codes), JSON.stringify(r.rec.steps), 'seen', JSON.stringify((globalThis as any).s11seen));
  for (const w of ['close', 'end'] as const) for (const [k, v] of Object.entries(r[w])) if (Array.isArray(v) && v.length > 0) console.log(`  ${w} ${k}`, v);
}
