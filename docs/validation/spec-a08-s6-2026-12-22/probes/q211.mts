import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = process.cwd();
const at = (p: string) => pathToFileURL(join(root, p)).href;
const arr: any = await import(at('packages/kernel/src/arr/index.ts'));
const sup: any = await import(at('packages/kernel/test/arr/booleans-buffers/support.ts'));
const pt = (x: number, y: number) => ({ x, y });
const MOVES = ['W_ATTRACTED', 'W_STRETCH_SHARED', 'W_WEDGE_ROUTED', 'W_PLACED'];
function maxDist(rs: any[], chain: any[]) { let m = 0, who: any = null; for (const p of rs.flat()) { let d = Infinity; for (let i = 0; i + 1 < chain.length; i++) d = Math.min(d, sup.distToSegment(p.x, p.y, chain[i], chain[i + 1])); if (d > m) { m = d; who = p; } } return [m, who]; }
function run(label: string, c: any[], w: number, j: string, e: string) {
  const r = arr.buffer([c], w, j, e);
  if (!r.ok) { console.log(label, 'REFUSED', r.code, r.detail, JSON.stringify(r.warnings ?? null)); return; }
  const moved = r.warnings.some((x: any) => MOVES.includes(x.code) && x.count > 0);
  const [m, who] = maxDist(r.value, c);
  console.log(label, 'rings', r.value.map((x: any) => `${x.length}v area2 ${sup.area2Exact(x)} simple ${sup.simpleRing(x)}`).join(' | '), 'maxDist', m.toFixed(2), JSON.stringify(who), 'bound', (2 * Math.SQRT2 * w + (moved ? Math.SQRT2 * 26 : 1)).toFixed(2), 'warnings', JSON.stringify(r.warnings.map((x: any) => [x.code, x.count])));
  return r;
}
const c = [pt(0, 1926), pt(10415, 0), pt(0, 2579), pt(8393, 3)];
const r = run('q211', c, 1994, 'round', 'round');
if (r) for (const ring of r.value) if (!sup.simpleRing(ring)) {
  // where it is not simple
  const n = ring.length;
  const orient = (a: any, b: any, p: any) => (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
  const seen = new Map<string, number>();
  ring.forEach((p: any, i: number) => { const k = `${p.x},${p.y}`; if (seen.has(k)) console.log('repeat vertex', k, seen.get(k), i); else seen.set(k, i); });
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = ring[i], b = ring[(i + 1) % n], p = ring[j], q = ring[(j + 1) % n];
    const o1 = Math.sign(orient(a, b, p)), o2 = Math.sign(orient(a, b, q)), o3 = Math.sign(orient(p, q, a)), o4 = Math.sign(orient(p, q, b));
    if (o1 * o2 < 0 && o3 * o4 < 0) console.log('cross', i, j, JSON.stringify([a, b, p, q]));
    if ((i + 1) % n === j) { if (o2 === 0) { const dot = (a.x - b.x) * (q.x - b.x) + (a.y - b.y) * (q.y - b.y); if (dot > 0) console.log('spike at', j, JSON.stringify([a, b, q])); } }
    else if ((j + 1) % n !== i) for (const [u, v, z, nm] of [[a, b, p, 'p'], [a, b, q, 'q'], [p, q, a, 'a'], [p, q, b, 'b']] as any) { if (orient(u, v, z) === 0) { const dot = (z.x - u.x) * (v.x - u.x) + (z.y - u.y) * (v.y - u.y); const l2 = (v.x - u.x) ** 2 + (v.y - u.y) ** 2; if (dot >= 0 && dot <= l2) console.log('touch', nm, i, j, JSON.stringify([u, v, z])); } }
  }
  console.log(JSON.stringify(ring.map((p: any) => [p.x, p.y])));
}
