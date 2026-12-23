// The two towns' own places as cheap fixtures: the real deck ends, the real points of the perimeter and of the street's last
// step (moved by whole centimetres into a small frame), laid by the kernel's own insertion on a straight river.
import { pathToFileURL } from 'node:url';
import { world } from './hand.mts';
import { docOf } from './load.mts';
const R0 = '/home/user/maps-scratch/q258/refute/';
const G = { layer: 'ground', part: 0 };
const vs: [string, any][] = [];
for (const n of ['v-tree', 'v-final']) vs.push([n, await import(pathToFileURL(`${R0}${n}.ts`).href)]);
vs.push(['tracer', await import('file:///home/user/maps-scratch/q258/proof/receipts-patched.ts')]);
const K: any = await import('file:///home/user/wt-now/plat/packages/kernel/src/index.ts');
const pass = (r: any): boolean => r.builtWithSpan === r.built && r.builtWayNamed === r.built && r.sitesClear === r.sites - r.built && r.wayOverWaterOffSpan === 0;
const say = (name: string, m: any): void => { const p = m.k.plat(G); console.log(name, vs.map(([n, x]) => { const r = x.bridgeReceipt(m.k, p, m.water, m.s4); return `${n} ${pass(r) ? 'pass' : 'FAIL'} ${r.builtWithSpan}/${r.built} ${r.sitesClear}/${r.sites - r.built} ${r.wayOverWaterOffSpan}`; }).join(' | ')); };
const per = docOf(`${R0}c297.json`).s6.perimeter as { x: number; y: number }[];
const o = { x: 88_900, y: -47_550 };
const mv = (q: any): any => ({ x: q.x - o.x, y: q.y - o.y });
{
  const m = world(mv({ x: 90722, y: -47739 }), mv({ x: 87046, y: -47361 }));
  const i = per.findIndex((q, n) => { const t = per[(n + 1) % per.length]; const has = (a: any): boolean => (a.x === 89013 && a.y === -47749) || (a.x === 89118 && a.y === -47495); return has(q) && has(t); });
  const pts = []; for (let n = -5; n <= 6; n += 1) pts.push(mv(per[(i + n + per.length) % per.length]));
  m.line('district_bound', 'hinterland:1', pts);
  const p = m.k.plat(G);
  const at: string[] = []; for (let v = 0; v < p.slots.vertex.top; v += 1) if (K.isVertexLive(p, v) && K.outgoing(p, v).length === 4) at.push(`${p.vertices.x[v] + o.x},${p.vertices.y[v] + o.y}`);
  say(`seed 297's deck and perimeter (crossing vertex ${at.join(' ')}):`, m);
}
{
  const o2 = { x: -20_536, y: -34_012 };
  const mv2 = (q: any): any => ({ x: q.x - o2.x, y: q.y - o2.y });
  // bridge:26 is the unused site: the world's bridge:1 is built, so lay the street at its unused bridge:2 by the same offsets
  const m = world(mv2({ x: -20536, y: -34012 }), mv2({ x: -23138, y: -36042 }));
  m.s4 = { bridges: [{ ...m.s4.bridges[0], state: 'site', way: null }, m.s4.bridges[1]], network: { ways: [{ id: 'way:2', bridge: null }] } };
  say("a site with S4's way over it, recorded unused (a fault):", m);
  const u = { x: m.a2.x, y: m.a2.y };
  const m2 = world(mv2({ x: -20536, y: -34012 }), mv2({ x: -23138, y: -36042 }));
  const r = m2.line('way', 'way:39', [{ x: u.x + 558, y: u.y + 645 }, { x: u.x + 2, y: u.y - 2 }], 'S5');
  const p = m2.k.plat(G);
  let v = -1; for (let q = 0; q < p.slots.vertex.top; q += 1) if (K.isVertexLive(p, q) && p.vertices.x[q] === u.x && p.vertices.y[q] === u.y) v = q;
  say(`seed 290's last step, proposed 2.83 cm beside the bank point (warnings ${JSON.stringify((r.warnings ?? []).map((w: any) => w.code ?? w))}; edges at the bank point ${K.outgoing(p, v).length}):`, m2);
}
