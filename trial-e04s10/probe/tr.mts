// s9.mts <plat root> <kind> <seed> [key=value ...] v=<variant,...> [commit=<variant>] -> one JSON line.
// S1 to S5 once; then S6's batch once per variant on the same arena, each read from the overlay and rolled back; then the committed variant.
// A variant is a word of cure letters (A B C D), '0' for the base. The switches are read by the prototype off globalThis.__S9.
import { createHash } from 'node:crypto';
const [root, kind, seedText, ...rest] = process.argv.slice(2);
const opt: Record<string, string> = Object.fromEntries(rest.map((x) => x.split('=')));
const seed = Number(seedText);
const L = await import(`${root}/packages/layout/src/index.ts`);
const F = await import(`${root}/packages/layout/test/growth/s5ab/sitefix.ts`);
const T = await import(`${root}/packages/layout/test/districts/support.ts`);
const K = await import(`${root}/packages/kernel/src/index.ts`);
const ST = await import(`${root}/packages/layout/src/districts/stage.ts`);
const FA = await import(`${root}/packages/layout/src/districts/faces.ts`);
const SE = await import(`${root}/packages/layout/src/districts/seeds.ts`);
const PE = await import(`${root}/packages/layout/src/districts/perimeter.ts`);
const BA = await import(`${root}/packages/layout/src/pipeline/base.ts`);
const base: Record<string, any> = { flat: L.FLAT_BLUEPRINT, river: L.RIVER_BLUEPRINT, relief60: F.RELIEF_60, relief3000: F.RELIEF_3000 };
let bp: any = { ...base[kind] };
if (opt.area !== undefined) bp.size = { ...bp.size, areaHa: Number(opt.area) };
if (opt.test !== undefined) bp = F.testSized(bp);
if (opt.south !== undefined) bp.site = { ...bp.site, river: { inflowBearingCdeg: 18000, mouth: 'none' } };
if (opt.rings === 'drawn') bp.rings = 'drawn';
const name = [kind, seed, ...rest.filter((x) => !/^(v|commit|s8|at|dump)=/.test(x))].join(' ');
const variants = (opt.v ?? '0').split(',');
const setV = (v: string) => { (globalThis as any).__S9 = new Set(v === '0' ? [] : v.split('')); };
const t0 = Date.now();
const registry = L.createRegistry();
L.registerBase(registry);
if (opt.coarse !== undefined) {
  const S = await import(`${root}/packages/site/src/index.ts`);
  const TB = await import(`${root}/packages/tables/src/index.ts`);
  const wl = TB.loadWorkLimits();
  registry.river.set('coarse', { rivers: (b: any, terrain: any, water: any, ctx: any, k: any) => S.riverStrategy({ hydroCoarsen: true, hydroCellsLimit: L.hydroCellsLimit(terrain, ctx.tables, ctx.rung.rung, wl) }).rivers(b, terrain, water, ctx, k) });
  bp.river = 'coarse';
}
const product = registry.products.get('base');
if (opt.s8 === undefined) product.stages.splice(product.stages.findIndex((s: any) => K.stageText(s.id) === 'S8'), 1);
const at6 = product.stages.findIndex((s: any) => K.stageText(s.id) === 'S6');
const s6st = product.stages[at6];
const sha = (x: unknown) => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);
const r1 = (x: number) => Math.round(x * 10) / 10;
const rec: any = { name, vs: {} };
const minR = 'primary';
const sd = (q: any, a: any, b: any) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy; const t = l === 0 ? 0 : Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / l)); return Math.hypot(a.x + t * dx - q.x, a.y + t * dy - q.y); };
function read(p: any, input: any, o: any): any {
  const g = FA.faceGraph(p, { ways: new Map(input.ways.map((w: any) => [w.id, w.class])), minBarrierClass: minR, perimeter: o.hinterland, water: new Set((input.water?.bodies ?? []).map((b: any) => b.id)) });
  const alive = o.grow.grown.filter((d: any) => d.mergedInto < 0);
  const at = new Map<string, number>(); o.districts.forEach((d: any, i: number) => at.set(d.id, alive[i].seed.order));
  const own = g.faces.map((f: any) => (f.owner !== null && at.has(f.owner) ? at.get(f.owner) : -1));
  const apart = new Set(o.report.apart); const loose = input.loose ?? [];
  const ringOf = (i: number) => loose.findIndex((r: any) => SE.faceInRing(g, i, r));
  const [fl, top] = o.report.bandHa.map((x: number) => x * 1e8);
  let split = 0, areaOff = 0;
  const byD = new Map<number, number[]>(); own.forEach((o2: number, i: number) => { if (o2 >= 0) (byD.get(o2) ?? byD.set(o2, []).get(o2)!).push(i); });
  const rows = alive.map((d: any) => {
    const fs = byD.get(d.seed.order) ?? []; const me = d.seed.order;
    const seen = new Set([fs[0]]); const q = [fs[0]]; while (q.length) { const m = q.pop()!; for (const j of g.links[m].keys()) if (own[j] === me && !seen.has(j)) { seen.add(j); q.push(j); } }
    if (seen.size !== fs.length) split++;
    const a = fs.reduce((s, i) => s + g.faces[i].areaCm2, 0); if (Math.abs(a - d.areaCm2) > 1) areaOff++;
    let wall = 0, per = 0; const m = new Map<string, number>();
    for (const i of fs) for (const ring of g.rings[i]) for (const h of ring) {
      const j = g.halfFace.get(h ^ 1); if (j !== undefined && own[j] === me) continue;
      const len = FA.edgeLength(p, h); per += len; const bits = (g.links[i].get(j) ?? { barriers: 0 }).barriers;
      const roles = K.rowsOn(p, 'edge', h).map((r: any) => K.roleInfo(p.roles.kind[r]).name);
      if (roles.includes('wall') || roles.includes('wall_gate')) wall += len;
      const who = j === undefined ? 'none' : own[j] >= 0 ? `d${own[j]}` : g.faces[j].water ? 'water' : (g.faces[j].owner ?? 'null').split(':')[0]; const kk = `${who}|${bits}`; m.set(kk, (m.get(kk) ?? 0) + len);
    }
    const c = g.faces[d.seed.face].centroid;
    const row: any = [me, d.seed.kind, Math.round(a / 1e4), fs.length, Math.round(c.x / 100), Math.round(c.y / 100), apart.has(me) ? 1 : 0, ringOf(d.seed.face), r1(2 * a / Math.max(1, per) / 100), r1(wall / 100)];
    if (a < fl) row.push(Object.fromEntries([...m].map(([k, v]) => [k, r1(v / 100)])));
    return row;
  });
  // the loose rings: districts in each, whether a main road parts it
  const rings = loose.map((r: any, ri: number) => { const fs = g.faces.map((_: any, i: number) => i).filter((i: number) => g.faces[i].side === 'inside' && !g.faces[i].water && SE.faceInRing(g, i, r)); const ds = new Set<number>(); let road = 0, noD = 0; for (const i of fs) { if (own[i] >= 0) ds.add(own[i]); else noD += g.faces[i].areaCm2; for (const [j, l] of g.links[i]) if (j > i && fs.includes(j) && (l.barriers & 1)) road += l.lengthCm; } return [ds.size, Math.round(road / 100), Math.round(noD / 1e4), ...[...ds].map((x) => Math.round((byD.get(x) ?? []).reduce((s, i) => s + g.faces[i].areaCm2, 0) / 1e4))]; });
  // scraps given to strips, those outside the last wall read apart
  const lw = input.ribbon === true ? input.walls?.at(-1)?.line : undefined;
  const scraps = o.grow.scraps.map((s: any) => { const d = o.grow.grown.find((x: any) => x.seed.order === s.from); let wall = 0; for (const i of d.faces) for (const ring of g.rings[i]) for (const h of ring) { const roles = K.rowsOn(p, 'edge', h).map((r: any) => K.roleInfo(p.roles.kind[r]).name); if (roles.includes('wall') || roles.includes('wall_gate')) wall += FA.edgeLength(p, h); } const c = g.faces[d.seed.face].centroid; const spur = d.faces.reduce((sum: number, i: number) => { for (const ring of g.rings[i]) for (const h of ring) if (g.halfFace.get(h ^ 1) === i) sum += FA.edgeLength(p, h); return sum; }, 0); return { a: Math.round(d.areaCm2 / 1e4), out: lw !== undefined && !SE.faceInRing(g, d.seed.face, lw), wall: r1(wall / 100), shared: r1(s.sharedCm / 100), width: r1(2 * d.areaCm2 / (d.perimeterCm - spur) / 100), raw: r1(2 * d.areaCm2 / d.perimeterCm / 100), at: [Math.round(c.x / 100), Math.round(c.y / 100)], across: s.acrossWall }; });
  // every coarse face of the districts inside the last wall that is larger than the band's top: what lies in it and round it
  const cls6 = new Map(input.ways.map((w: any) => [w.id, w.class]));
  const inW = (i: number, w: any) => SE.faceInRing(g, i, w.line);
  const bigFaces = g.faces.map((f: any, i: number) => i).filter((i: number) => own[i] >= 0 && g.faces[i].areaCm2 > top).map((i: number) => {
    let spur = 0; const spurWays = new Set<string>(); const round: Record<string, number> = {};
    for (const ring of g.rings[i]) for (const h of ring) { const len = FA.edgeLength(p, h); const rows6 = K.rowsOn(p, 'edge', h).map((r: any) => [K.roleInfo(p.roles.kind[r]).name, K.idOf(p, p.roles.entity[r])]); const self = g.halfFace.get(h ^ 1) === i; if (self) { spur += len / 2; for (const [ro, e] of rows6) if (ro === 'way') spurWays.add(e); continue; } const k = rows6.map(([ro, e]: any) => (ro === 'way' ? cls6.get(e) : ro === 'district_bound' ? null : ro)).filter((q: any) => q !== null).sort().join('+') || 'bare'; round[k] = Math.round((round[k] ?? 0) + len / 100); }
    const xs = g.rings[i][0].map((h: any) => p.vertices.x[p.halfEdges.origin[h]]), ys = g.rings[i][0].map((h: any) => p.vertices.y[p.halfEdges.origin[h]]);
    return { d: own[i], out: apart.has(own[i]), ha: r1(g.faces[i].areaCm2 / 1e8 * 10) / 10, rings: g.rings[i].length, spurM: Math.round(spur / 100), spurWays: spurWays.size, round, stage: input.walls.findIndex((w: any) => inW(i, w)), walls: input.walls.length, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map((q: number) => Math.round(q / 100)), seed: alive.find((d: any) => d.seed.order === own[i]).seed.face === i };
  });
  const { lineages: _l, ...x } = o;
  const seams = o.seams.length;
  return { dig: sha([x.districts, x.seams, x.quarters, x.typing, x.hinterland, x.perimeter, [...o.lineages], { ...o.grow, owner: [...o.grow.owner] }, o.report]), arena: sha([0, 1, 2].map((l) => [...K.recomputeLevelDigest(p, l)])), nd: o.report.nd, band: o.report.bandHa.map((x2: number) => Math.round(x2 * 100) / 100), n: o.report.districts, apart: apart.size, unowned: o.report.unowned, leftOpen: o.report.leftOpen, dropped: o.report.seedsDropped.length, workCut: o.report.workCut, split, areaOff, seams, rows, rings, scraps, bigFaces, kinds: alive.map((d: any, i: number) => [d.seed.order, o.districts[i].kind]), nq: o.report.nq, merges: o.grow.merges.map((m2: any) => [m2.from, m2.into, r1(m2.sharedCm / 100), Math.round(m2.areaCm2 / 1e4), m2.by ?? '']) , bigFace: rows.map((r: any) => [r[0], Math.round(Math.max(...(byD.get(r[0]) ?? [0]).map((i) => g.faces[i].areaCm2)) / 1e4)]).filter((q: any) => q[1] * 1e4 > top) };
}
function q305(input: any, state: any): any {
  const half = new Map(state.ways.map((w: any) => [w.id, [w.class, (typeof w.width === 'number' ? w.width : Math.max(...w.width.values)) / 2]]));
  return half;
}
product.stages[at6] = { ...s6st, run: (i: any, c: any) => {
  const s6in = BA.baseS6Input(i, c.kernel, c);
  if (s6in.ok) {
    const input = s6in.value; const tPer = Date.now();
    for (const v of variants) {
      setV(v); (globalThis as any).__TR = []; const tv = Date.now();
      const per = PE.settlementPerimeterRung(input.boundary, input.kernel, { ...(input.ribbon === true ? { offsetCm: 0 } : {}), frame: input.frame, tables: input.tables });
      const key = rec.vs[v] === undefined ? v : `${v}'`;
      if (!per.ok) { rec.vs[key] = { refused: `perimeter ${per.code}` }; continue; }
      const b = ST.s6Batch(input.kernel.plat(input.key), input, per.value.ring);
      let got: any = null;
      input.kernel.tx(b.spec, (o: any) => { const r = b.fn(o); try { got = r.ok ? read(o.plat, input, r.value) : { refused: `${r.code} ${r.detail}` }; } catch (e) { got = { refused: `probe ${String((e as Error).stack)}` }; } return { ok: false, code: 'E_INVARIANT', detail: 'probe' }; });
      got.trace = (globalThis as any).__TR; got.ms = Date.now() - tv; rec.vs[key] = got;
    }
    rec.ribbon = input.ribbon === true; rec.walls = input.walls.length; rec.loose = (input.loose ?? []).length;
  } else rec.noInput = s6in.detail;
  setV(opt.commit ?? '0');
  const r = s6st.run(i, c); if (!r.ok) rec.refusedS6 = `${r.code} ${r.detail}`; return r;
} };
let out: any;
try { out = L.run(registry, { ...bp, seed }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] }); } catch (e) { rec.threw = String(e); console.log(JSON.stringify(rec)); process.exit(0); }
rec.ms = Date.now() - t0; rec.bugs = out.report.bugs.map((b: any) => `${b.stage} ${b.cls}`); rec.warnings = out.report.stages.find((s: any) => s.name === 'S6')?.warnings ?? {};
const s6 = out.model.data.get('s6'); const st = out.model.data.get('s5.growth');
if (s6 !== undefined && st !== undefined) {
  const p = out.model.plats.get('ground/0'); const cls = new Map(st.ways.map((w: any) => [w.id, w.class]));
  const half = new Map(st.ways.map((w: any) => [w.id, (typeof w.width === 'number' ? w.width : Math.max(...w.width.values)) / 2]));
  const main = T.edgesL1(p).filter((e: any) => e.rows.some((r: any) => r.role === 'way' && ['primary', 'through'].includes(cls.get(r.entity) as string)));
  const C = 5000; const cells = new Map<string, any[]>();
  for (const m of main) { const h = Math.max(...m.rows.filter((r: any) => r.role === 'way').map((r: any) => half.get(r.entity) ?? 0)); for (let x = Math.floor(Math.min(m.a.x, m.b.x) / C) - 1; x <= Math.floor(Math.max(m.a.x, m.b.x) / C) + 1; x++) for (let y = Math.floor(Math.min(m.a.y, m.b.y) / C) - 1; y <= Math.floor(Math.max(m.a.y, m.b.y) / C) + 1; y++) { const kk = `${x},${y}`; (cells.get(kk) ?? cells.set(kk, []).get(kk)!).push([m, h]); } }
  const seg = (a: any, b: any, c: any, d: any) => { const o = (u: any, v: any, w: any) => Math.sign((v.x - u.x) * (w.y - u.y) - (v.y - u.y) * (w.x - u.x)); return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b); };
  const pts: any[] = []; const ring = s6.perimeter;
  for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length]; const l = Math.hypot(b.x - a.x, b.y - a.y); const n = Math.max(1, Math.round(l / 100)); for (let j = 0; j < n; j++) { const t = (j + 0.5) / n; const q = { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }; let h0 = 0, cross = false; for (const [m, h] of cells.get(`${Math.floor(q.x / C)},${Math.floor(q.y / C)}`) ?? []) if (sd(q, m.a, m.b) < h) { h0 = Math.max(h0, h); const u = { x: q.x - (b.x - a.x) / n / 2 * 1.01, y: q.y - (b.y - a.y) / n / 2 * 1.01 }, v = { x: q.x + (b.x - a.x) / n / 2 * 1.01, y: q.y + (b.y - a.y) / n / 2 * 1.01 }; if (seg(u, v, m.a, m.b)) cross = true; } pts.push([l / n, h0, cross, q]); } }
  const z = Math.max(0, pts.findIndex((x) => x[1] === 0)); const runs: any[] = []; let cur: any = null;
  for (let i = 0; i < pts.length; i++) { const [l, h, c, q] = pts[(z + i) % pts.length]; if (h === 0) { if (cur) runs.push(cur); cur = null; continue; } cur ??= { m: 0, w: 0, cross: 0, q }; cur.m += l / 100; cur.w = Math.max(cur.w, 2 * h / 100); if (c) cur.cross++; }
  if (cur) runs.push(cur);
  rec.q305 = { m: Math.round(runs.reduce((x, r) => x + r.m, 0)), n: runs.length, along: runs.filter((r) => r.cross === 0 || r.m > 4 * r.w).map((r) => [Math.round(r.m), r.w, r.cross, Math.round(r.q.x / 100), Math.round(r.q.y / 100)]) };
  if (opt.s8 !== undefined) {
    const inf = out.model.data.get('infill'); const blocks = out.model.data.get('blocks'); rec.s8 = { refused: inf?.report.refused, blocks: blocks?.length, inf: Object.fromEntries(Object.entries(inf?.report ?? {}).map(([k, v]) => [k, Array.isArray(v) ? v.length : v])) };
    const area2 = (f: number, lv: number) => K.faceRings(p, lv, f).reduce((s: number, r: any) => s + T.area2Of(r) / 2, 0);
    const bfs = inf?.blockFaces ?? []; const bd = new Map((blocks ?? []).map((b: any) => [b.id, b.district]));
    const kA = (b: any) => Math.round(Math.abs(T.area2Of(b.kerb)) / 2 / 1e4); const boxOf = (k: any) => [Math.min(...k.map((q: any) => q.x)), Math.min(...k.map((q: any) => q.y)), Math.max(...k.map((q: any) => q.x)), Math.max(...k.map((q: any) => q.y))].map((x) => Math.round(x / 100));
    const outB = (b: any) => { const w = st.stages.filter((x: any) => x.wall !== null).at(-1)?.wall; return w !== undefined && !T.insidePoly(w, b.seeds[0] ?? b.kerb[0]); };
    const row = (b: any) => ({ a: kA(b), how: b.how, d: bd.get(b.block), out: outB(b), box: boxOf(b.kerb), seed: b.seeds.map((q: any) => [Math.round(q.x / 100), Math.round(q.y / 100)]) });
    rec.s8.how = {}; for (const b of bfs) rec.s8.how[b.how] = (rec.s8.how[b.how] ?? 0) + 1;
    rec.s8.unres = bfs.filter((b: any) => b.how === 'unresolved').map(row).sort((a: any, b: any) => b.a - a.a);
    rec.s8.big = bfs.slice().sort((a: any, b: any) => kA(b) - kA(a)).slice(0, 12).map(row);
    rec.s8.why = (inf?.report.districts ?? []).filter((d: any) => d.faces.some((q: any) => q.outcome === 'unresolved')).map((d: any) => { const un = d.faces.filter((q: any) => q.outcome === 'unresolved').map((q: any) => q.face); return { d: d.district, faces: un.map((u: string) => { const h: any = {}; for (const r of d.rungs) if (r.face === u) { const kk = `${r.rung}/${r.outcome}/${r.why ?? ''}`; h[kk] = (h[kk] ?? 0) + 1; } return h; }) }; });
    if (opt.dump !== undefined) { const fs = await import('node:fs'); const roads = st.ways.filter((w: any) => ['primary', 'through'].includes(w.class)).map((w: any) => w.id); fs.writeFileSync(opt.dump, JSON.stringify({ perimeter: s6.perimeter, walls: st.stages.filter((x: any) => x.wall !== null).map((x: any) => x.wall), blocks: bfs.filter((b: any) => kA(b) > 6000 || b.how === 'unresolved').map((b: any) => ({ ...row(b), kerb: b.kerb, rows: (() => { const near: any[] = []; const bx = boxOf(b.kerb).map((x) => x * 100); for (const e of T.edgesL1(p)) { const mx = (e.a.x + e.b.x) / 2, my = (e.a.y + e.b.y) / 2; if (mx > bx[0] - 3000 && mx < bx[2] + 3000 && my > bx[1] - 3000 && my < bx[3] + 3000) near.push([e.a, e.b, e.rows.map((r: any) => `${r.role}:${r.entity}:${cls.get(r.entity) ?? ''}`), T.ownerOfL1(p, e.left), T.ownerOfL1(p, e.right)]); } return near; })() })), half: [...half], roads })); }
    if (opt.at !== undefined) { const [x, y] = opt.at.split(':').map((q) => Number(q) * 100); rec.at = [1, 2].map((lv) => { for (let f = 0; f < p.slots.face[lv].top; f++) if (K.isFaceLive(p, lv, f)) { const rr = K.faceRings(p, lv, f); if (rr.length && T.insidePoly(rr[0], { x, y }) && !rr.slice(1).some((h: any) => T.insidePoly(h, { x, y }))) { const h = p.faces[lv].owner[f]; return { lv, f, a: Math.round(area2(f, lv) / 1e4), owner: h >= 0 ? K.idOf(p, h) : null, l1: lv === 1 ? null : T.ownerOfL1(p, p.faces[2].parent[f]), ring: rr[0].length }; } } return null; }); rec.atBlocks = bfs.filter((b: any) => bd.get(b.block) === rec.at[0]?.owner).map(row); }
  }
}
console.log(JSON.stringify(rec));
process.exit(0);
