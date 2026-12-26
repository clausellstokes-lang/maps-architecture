// commit2.mts <cases.jsonl> <out.jsonl>: made streets (first point a gate, last a frame pin) through commitRoutes; what the arena then holds.
import { commitOuterRing, commitRoutes } from '@plat/layout';
import { tableView } from '@plat/tables';
import { readFileSync, writeFileSync } from 'node:fs';
const SUP = await import(import.meta.resolve('@plat/layout').replace(/src\/index\.ts$/, 'test/backbone/support.ts'));
const { smallSite, kernelFor, wayEdges } = SUP;
type XY = { x: number; y: number };
const key = (p: XY): string => `${p.x},${p.y}`;
const o2 = (p: XY, q: XY, r: XY): number => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));
const [inp, outp] = process.argv.slice(2); const rows: string[] = [];
for (const line of readFileSync(inp, 'utf8').split('\n').filter((l) => l !== '')) {
  const streets: number[][][] = JSON.parse(line);
  const routes = streets.map((pts, k) => ({ id: `gate:${k}/out`, order: k, part: 'outward', class: 'through', points: pts.map(([x, y], i) => ({ at: { x, y }, ...(i === 0 ? { pin: 'gate', pinId: `gate:${k}` } : i === pts.length - 1 ? { pin: 'frame' } : {}) })), spans: [], from: { kind: 'gate', id: `gate:${k}` }, to: { kind: 'bearing', bearingCdeg: 0 } }));
  const site = smallSite(1); const { plat, k: kernel } = kernelFor(site); commitOuterRing(site, kernel);
  const row: any = {};
  try {
    const o: any = commitRoutes(routes as never, kernel, { tables: tableView(), rung: 'CITY', spacingCm: 2500 });
    row.ok = o.ok;
    if (!o.ok) row.why = String(o.detail).slice(0, 140);
    else {
      row.uns = o.value.report.unsmoothed; row.chains = o.value.graph.chains.length; row.kinds = o.value.network.junctions.map((j: any) => j.kind).filter((x: string) => x !== 'gate' && x !== 'end').sort().join('');
      // from the arena: a vertex of two ways, or of three way edges, that has no junction of the network at its place; two way edges that cross
      const ways = wayEdges(plat); const deg = new Map<string, Set<string>>(); const arms = new Map<string, number>(); const es: [XY, XY, string][] = [];
      for (const [id, l] of ways) for (const [a, b] of l) { es.push([a, b, id]); for (const p of [a, b]) { deg.set(key(p), (deg.get(key(p)) ?? new Set()).add(id)); arms.set(key(p), (arms.get(key(p)) ?? 0) + 1); } }
      const jat = new Set(o.value.graph.nodes.filter((n: any, i: number) => o.value.graph.chains.some((c: any) => c.nodes[0] === i || c.nodes[c.nodes.length - 1] === i)).map((n: any) => key(n.at)));
      row.twoWaysOffANode = [...deg].filter(([k2, s]) => (s.size > 1 || (arms.get(k2) ?? 0) > 2) && !jat.has(k2)).length;
      let x = 0; for (let i = 0; i < es.length; i += 1) for (let j = i + 1; j < es.length; j += 1) { const [a, b] = es[i]; const [c, d] = es[j]; if (o2(a, b, c) * o2(a, b, d) < 0 && o2(c, d, a) * o2(c, d, b) < 0) x += 1; }
      row.edgesCross = x;
    }
  } catch (e) { row.threw = String((e as Error).message).slice(0, 160); }
  rows.push(JSON.stringify(row));
}
writeFileSync(outp, rows.join('\n') + '\n');
const all = rows.map((r) => JSON.parse(r));
console.log(JSON.stringify({ cases: all.length, threw: all.filter((r) => r.threw).length, refused: all.filter((r) => r.ok === false).length, committed: all.filter((r) => r.ok).length, unsmoothedAny: all.filter((r) => r.ok && r.uns > 0).length, twoWaysOffANode: all.filter((r) => r.ok && r.twoWaysOffANode > 0).length, edgesCross: all.filter((r) => r.ok && r.edgesCross > 0).length, why: [...new Set(all.filter((r) => r.ok === false).map((r) => r.why.slice(0, 90)))].slice(0, 4), threwWhat: [...new Set(all.filter((r) => r.threw).map((r) => r.threw))].slice(0, 3) }));
