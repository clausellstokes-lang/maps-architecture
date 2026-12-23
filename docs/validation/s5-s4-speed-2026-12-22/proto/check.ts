// node check.mjs <kind>:<seed>[:test] ... : the arrangement S5 leaves, checked whole (FA_PLAIN=1 for the plain-geometry strips)
import { STAGES, stageText, faceRings, faceWalk, isFaceLive, idOf, compareKeys } from '@plat/kernel';
import { baseArena, createRegistry, registerBase, run, s8Stage } from '@plat/layout';
import { fixtureBlueprint } from 'PLAT/bench/src/fusion/runs.ts';
import { fixtureNamed, sized } from 'PLAT/bench/src/site/fixtures.ts';
import { checkIndexState } from 'PLAT/packages/kernel/src/index/fresh.ts';
import { checkCI } from 'PLAT/packages/kernel/src/invariants/whole.ts';
import { distToRing, selfTouches, inside } from 'PLAT/packages/layout/src/enceinte/plane.ts';
import { ringIsSimple } from 'PLAT/packages/layout/src/siting/geom.ts';
import { writeFileSync } from 'node:fs';
let WHY = ''; const DUMP = process.env.SETDUMP; // a folder: each town's wall and setback lines, for setcmp.py
const A = process.argv.slice(2); const FULL = A[0] === '--full' ? (A.shift(), true) : false;
for (const spec of A) {
  const [kind, seedS, size = 'city'] = spec.split(':'); const t = size === 'test';
  const registry = createRegistry(); registerBase(registry); const product = registry.products.get('base') as any;
  if (!FULL) { const kept = product.stages.filter((s: any) => ['S1', 'S3', 'S4', 'S5'].includes(stageText(s.id))); product.stages.splice(0, product.stages.length, ...kept); }
  const bp: any = kind === 'fusion' || kind === 'integrated' || kind === 'river' ? fixtureBlueprint({ ...(t ? { frameHa: 900, walledHa: 30 } : {}), ...(kind === 'river' ? { river: true } : {}) } as any) : sized((fixtureNamed(kind) as any).blueprint, t ? 'test' : 'city');
  const out: any = {}; let model: any; WHY = '';
  for (const [i, s] of (product.stages as any[]).entries()) product.stages[i] = { ...s, run(x: unknown, c: unknown) { const r = s.run(x, c); if (!r.ok) WHY = stageText(s.id) + ' ' + r.code + ' ' + String(r.detail).slice(0, 700); return r; } };
  try { model = run(registry, { ...bp, seed: Number(seedS) } as any, { kind: 'all' } as any, { arenas: () => [baseArena(bp)] } as any).model; } catch (e) { console.log(JSON.stringify({ town: spec, threw: String((e as Error).message).slice(0, 200) })); continue; }
  const state = model.data.get('s5.growth'); if (state === undefined) { console.log(JSON.stringify({ town: spec, refused: true, why: WHY })); continue; }
  const key = { layer: 'ground', part: 0 } as any; const k = model.kernel; const p = k.plat(key);
  const bad: string[] = [];
  const ix = checkIndexState(p); if (ix.length > 0) bad.push('index ' + String(ix[0]));
  for (const c of checkCI(p)) if (!(c as any).holds && (c as any).class !== 'soft') bad.push('whole-arena ' + JSON.stringify(c).slice(0, 160));
  // the faces of L1 tile their L0 parents, to the unit (twice the area, integers)
  const a2 = (r: any[]): bigint => { let s = 0n; for (let i = 0; i < r.length; i += 1) { const a = r[i]; const b = r[(i + 1) % r.length]; s += BigInt(a.x) * BigInt(b.y) - BigInt(b.x) * BigInt(a.y); } return s; };
  const area = (l: 0 | 1, f: number): bigint => faceRings(p, l, f).map((r: any, i: number) => { const v = a2(r); return i === 0 ? v : v > 0n ? -v : v; }).reduce((x: bigint, y: bigint) => x + y, 0n);
  const sum = new Map<number, bigint>(); let nf = 0;
  for (let f = 0; f < p.slots.face[1].top; f += 1) if (isFaceLive(p, 1, f)) { nf += 1; const q = p.faces[1].parent[f]; sum.set(q, (sum.get(q) ?? 0n) + area(1, f)); }
  for (const [q, s] of sum) if (q >= 0 && area(0, q) !== s) bad.push(`L1 faces of L0 face ${q} sum to ${s}, it holds ${area(0, q)}`);
  // each wall: closed, simple, no side touching another; each gate a vertex of it; the setback lines at their widths
  const lines = (role: string, entity: string): any[][] => { const r = k.resolve({ role, entity }, key); if (r.view !== 'edges') return []; return r.runs.map((run: number[]) => { const o = run.map((h) => ({ x: p.vertices.x[p.halfEdges.origin[h]], y: p.vertices.y[p.halfEdges.origin[h]] })); const z = run[run.length - 1] ^ 1; o.push({ x: p.vertices.x[p.halfEdges.origin[z]], y: p.vertices.y[p.halfEdges.origin[z]] }); return o; }); };
  const encs = model.data.get('enceintes') as any[]; const era = state.slice.site.tables.table('walls').row('era.default'); const cm = (c: string): number => Math.round((era.get(c) as any).value * 100);
  const w = { inner: cm('thicknessM') / 2 + cm('innerSetbackM'), outer: cm('thicknessM') / 2 + cm('outerSetbackGlacisM') };
  const off: number[] = []; let setV = 0; let wallV = 0; let gatesN = 0; let stripA = 0;
  for (const e of encs) {
    const wall = lines('wall', e.id); if (wall.length !== 1) { bad.push(`${e.id} in ${wall.length} runs`); continue; }
    const ring = wall[0].slice(0, -1); wallV += ring.length;
    if (wall[0][0].x !== wall[0][ring.length].x || wall[0][0].y !== wall[0][ring.length].y) bad.push(`${e.id} is open`);
    if (!ringIsSimple(ring)) bad.push(`${e.id} is not simple`); if (selfTouches(ring, 25)) bad.push(`${e.id} touches itself`);
    for (const g of e.gates) { const r = k.resolve({ role: 'gate', entity: g }, key); if (r.view === 'vertices' && r.vertices.length === 1) { gatesN += 1; const v = r.vertices[0]; if (!ring.some((q: any) => q.x === p.vertices.x[v] && q.y === p.vertices.y[v])) bad.push(`${g} is off its wall`); } }
    for (const l of lines('setback', e.id)) for (const q of l) { setV += 1; const d = distToRing(q, ring); const at = inside(ring, q) ? w.inner : w.outer; if (d > at * 0.93) off.push(d - at); }
    for (let f = 0; f < p.slots.face[1].top; f += 1) if (isFaceLive(p, 1, f) && p.faces[1].owner[f] >= 0 && idOf(p, p.faces[1].owner[f]).startsWith(`wall_strip:${e.id.slice(e.id.indexOf(':') + 1)}-`)) stripA += Number(area(1, f)) / 2e4;
  }
  off.sort((a, b) => a - b); const qn = (x: number): number => Math.round((off[Math.min(off.length - 1, Math.floor(x * off.length))] ?? 0) * 10) / 10;
  if (DUMP !== undefined) writeFileSync(`${DUMP}/${spec.replaceAll(':', '-')}.json`, JSON.stringify({ town: spec, w, encs: encs.map((e) => ({ id: e.id, wall: lines('wall', e.id), setback: lines('setback', e.id) })), ways: (model.data.get('ways') as any[]).map((y) => ({ id: y.id, width: y.width, lines: lines('way', y.id) })), waters: [] }));
  const ways = model.data.get('ways') as any[]; let wv = 0; let km = 0; for (const y of ways) for (const l of lines('way', y.id)) { wv += l.length; for (let i = 1; i < l.length; i += 1) km += Math.hypot(l[i].x - l[i - 1].x, l[i].y - l[i - 1].y) / 1e5; }
  const J = model.data.get('junctions') as any[];
  Object.assign(out, { town: spec, back: ((b) => { (globalThis as any).__faBack = 0; return b; })((globalThis as any).__faBack ?? 0), faces: nf, wallV, gates: gatesN, setV, stripM2: Math.round(stripA), offWidth: [qn(0), qn(0.01), qn(0.5), qn(0.99), qn(1)], ways: ways.length, sec: ways.filter((y) => y.class === 'secondary' || y.class === 'lane').length, wayV: wv, wayKm: Math.round(km * 1000) / 1000, junctions: J.length, bad });
  if (FULL) { const bl = model.data.get('blocks') as any[] ?? []; const la = model.data.get('lanes') as any[] ?? []; let lv = 0; let lkm = 0; let bent = 0; for (const y of la) for (const l of lines('way', y.id)) { lv += l.length; for (let i = 1; i < l.length; i += 1) { lkm += Math.hypot(l[i].x - l[i - 1].x, l[i].y - l[i - 1].y) / 1e5; if (i + 1 < l.length) { const ux = l[i].x - l[i - 1].x; const uy = l[i].y - l[i - 1].y; const vx = l[i + 1].x - l[i].x; const vy = l[i + 1].y - l[i].y; if (Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)) > 0.7) bent += 1; } } }
    out.districts = (model.data.get('districts') ?? []).length; out.blocks = bl.length; out.lanes = la.length; out.laneV = lv; out.laneKm = Math.round(lkm * 1000) / 1000; out.sharp = bent; }
  console.log(JSON.stringify(out));
}
