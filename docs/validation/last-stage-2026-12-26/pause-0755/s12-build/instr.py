# instruments the laying copy's toEdge: writes a line a call beside the town's own file; what it returns is the tree's
D='/home/user/maps-scratch/waves/build-M0-c-03-s12'
new=open('/home/user/maps-architecture/plat/packages/layout/src/backbone/stage.ts').read()
old=open('/home/user/maps-scratch/re0-wt/plat/packages/layout/src/backbone/stage.ts').read()
a=old.index('/** A road so many lattice steps from the frame'); b=old.index('/** A way over the ground longer than')
o=old[a:b].replace('toEdge','toEdge0').replace('frameEnds','frameEnds0').replace('FRAME_RUN_STEPS','FRAME_RUN0').replace('export ','')
new=new.replace('export function toEdge(','function toEdge1(')
new+='''
import { appendFileSync } from 'node:fs';
'''+o+'''
export function toEdge(nodes: readonly number[], lattice: Lattice, keep: number): number[] {
  const { points, rim, frame: f, spacingCm } = lattice;
  const n0 = toEdge0(nodes, lattice, keep);
  const n1 = toEdge1(nodes, lattice, keep);
  const inset = (n: number): number => Math.min(points[n].x - f.minX, f.maxX - points[n].x, points[n].y - f.minY, f.maxY - points[n].y);
  const first = nodes.findIndex((n) => rim[n] === 1);
  const near = nodes.findIndex((n) => rim[n] === 1 || inset(n) <= 6000);
  let way = 0;
  for (let i = near + 1; near !== -1 && i <= (first === -1 ? nodes.length - 1 : first); i += 1) way += Math.sqrt(d2(points[nodes[i - 1]], points[nodes[i]]));
  const ring = [{ x: f.minX, y: f.minY }, { x: f.maxX, y: f.minY }, { x: f.maxX, y: f.maxY }, { x: f.minX, y: f.maxY }] as LatticePoint[];
  const wet = (p: LatticePoint, e: LatticePoint): boolean => lattice.costs.water.faces.some((r) => segmentMeetsRing(r, p, e));
  const end = (fn: typeof frameEnds, c: readonly number[]): string => { const l = points[c[c.length - 1]]; const e = fn(points[c[Math.max(0, c.length - 2)]], l, ring, spacingCm).find((x) => !wet(l, x.at)); return e === undefined ? 'none' : `${String(e.at.x)},${String(e.at.y)}`; };
  const e0 = end(frameEnds0, n0);
  const e1 = end(frameEnds, n1);
  const l = points[n1[n1.length - 1]];
  appendFileSync(process.argv[5] + '.edge', JSON.stringify({ n: nodes.length, keep, first, near, way: Math.round(way), l0: n0.length, l1: n1.length, e0, e1, inset0: inset(n0[n0.length - 1]), rim1: rim[n1[n1.length - 1]], at: [l.x, l.y], again: toEdge1(n1, lattice, keep).length === n1.length }) + '\\n');
  return n1;
}
'''
open(D+'/lay/plat/packages/layout/src/backbone/stage.ts','w').write(new)
