// six.mts <plat root> <kind> <seed> [key=value ...] -> one JSON line. S1 to S6 whole (s8=1: S8 as well).
const [root, kind, seedText, ...rest] = process.argv.slice(2);
const opt: Record<string, string> = Object.fromEntries(rest.map((x) => x.split('=')));
const seed = Number(seedText);
const L = await import(`${root}/packages/layout/src/index.ts`);
const F = await import(`${root}/packages/layout/test/growth/s5ab/sitefix.ts`);
const T = await import(`${root}/packages/layout/test/districts/support.ts`);
const K = await import(`${root}/packages/kernel/src/index.ts`);
const base: Record<string, any> = { flat: L.FLAT_BLUEPRINT, river: L.RIVER_BLUEPRINT, relief60: F.RELIEF_60, relief3000: F.RELIEF_3000 };
let bp: any = { ...base[kind] };
if (opt.area !== undefined) bp.size = { ...bp.size, areaHa: Number(opt.area) };
if (opt.walled !== undefined) bp.walledHa = Number(opt.walled);
if (opt.test !== undefined) bp = F.testSized(bp);
if (opt.south !== undefined) bp.site = { ...bp.site, river: { inflowBearingCdeg: 18000, mouth: 'none' } };
if (opt.rings === 'drawn') bp.rings = 'drawn';
else if (opt.rings !== undefined) bp.rings = JSON.parse(opt.rings);
const name = [kind, seed, ...rest].join(' ');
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
if (opt.s8 === undefined) { const i = product.stages.findIndex((s: any) => K.stageText(s.id) === 'S8'); product.stages.splice(i, 1); }
const at6 = product.stages.findIndex((s: any) => K.stageText(s.id) === 'S6');
const s6st = product.stages[at6];
const details: string[] = [];
product.stages[at6] = { ...s6st, run: (i: any, c: any) => { const r = s6st.run(i, c); if (!r.ok) details.push(`${r.code} ${r.detail}`); return r; } };
let out: any;
try { out = L.run(registry, { ...bp, seed }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] }); } catch (e) { console.log(JSON.stringify({ name, threw: String(e) })); process.exit(0); }
const ms = Date.now() - t0;
const rec: any = { name, kind, seed, opt, ms, bugs: out.report.bugs.map((b: any) => `${b.stage} ${b.cls}`), details, warnings: out.report.stages.find((s: any) => s.name === 'S6')?.warnings ?? {} };
const s6 = out.model.data.get('s6');
const st = out.model.data.get('s5.growth');
if (s6 !== undefined && st !== undefined) {
  const p = out.model.plats.get('ground/0');
  const HA = 1e8;
  const r2 = (x: number) => Math.round(x * 100) / 100;
  const med = (xs: number[]) => (xs.length === 0 ? null : r2(T.median(xs) / HA));
  const last = st.stages[st.lastWithLand - 1];
  const walls = st.stages.filter((x: any) => x.wall !== null).map((x: any) => x.wall);
  const wall = walls.at(-1);
  rec.ribbon = last.boundary.ribbon === true; rec.walls = walls.length; rec.foldedLast = st.stages.length - st.lastWithLand;
  const R = s6.report;
  Object.assign(rec, { landHa: r2(R.landHa), nd: R.nd, band: R.bandHa.map(r2), districts: R.districts, apart: R.apart, leftOpen: R.leftOpen, unowned: R.unowned, belowFloor: R.belowFloor, scraps: R.scraps, dropped: R.seedsDropped, workCut: R.workCut, warningsS6: rec.warnings });
  // the arena's own reading: every face, its area, its side of the last wall
  const area = new Map<string, number>(); const side = new Map<string, Set<number>>();
  let openHa = 0; let stageLand = 0; const small: any[] = [];
  const ids = new Set(s6.districts.map((d: any) => d.id));
  const inside = (ring: any, f: number) => { let best: any = null, bd = -1; for (const rr of K.faceRings(p, 1, f)) for (let i = 0; i < rr.length; i++) { const a = rr[i], b = rr[(i + 1) % rr.length]; for (const q of [a, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }]) { const d = T.ringDist(ring, q); if (d > bd) { bd = d; best = q; } } } return T.insidePoly(ring, best); };
  const areaOf = (f: number) => K.faceRings(p, 1, f).reduce((s: number, r: any) => s + T.area2Of(r) / 2, 0);
  const water = new Set((out.model.data.get('water')?.bodies ?? []).map((b: any) => b.id));
  const outsideWall = new Map<number, boolean>();
  for (let f = 0; f < p.slots.face[1].top; f++) {
    if (!K.isFaceLive(p, 1, f)) continue;
    const o = T.ownerOfL1(p, f);
    if (o === null || !ids.has(o)) continue;
    const a = areaOf(f);
    area.set(o, (area.get(o) ?? 0) + a);
    const s = side.get(o) ?? side.set(o, new Set()).get(o)!;
    s.add(walls.findIndex((w: any) => inside(w, f)));
  }
  rec.twoSided = [...side].filter(([, s]) => s.size > 1).length;
  const all = s6.grow.grown.filter((d: any) => d.mergedInto < 0);
  const idAt = (d: any) => { const k = s6.districts.findIndex((x: any) => x === undefined); return k; };
  // districts come in the grown order of those that stand
  const rows = all.map((d: any, i: number) => ({ d, id: s6.districts[i].id, a: area.get(s6.districts[i].id) ?? 0, out: wall !== undefined && side.get(s6.districts[i].id)!.has(-1), stage: s6.districts[i].growthStage }));
  rec.areaAgrees = rows.every((r: any) => Math.abs(r.a - r.d.areaCm2) < 1);
  const ins = rows.filter((r: any) => !r.out); const ot = rows.filter((r: any) => r.out);
  rec.inside = ins.length; rec.outside = ot.length; rec.outsideHa = r2(ot.reduce((s: number, r: any) => s + r.a, 0) / HA);
  rec.outAreas = ot.map((r: any) => r2(r.a / HA)).sort((a: number, b: number) => a - b);
  rec.leastM2 = Math.round(Math.min(...rows.map((r: any) => r.a)) / 1e4); rec.leastOutM2 = ot.length === 0 ? null : Math.round(Math.min(...ot.map((r: any) => r.a)) / 1e4);
  const wardsOf = (xs: any[]) => xs.filter((r: any) => r.d.seed.kind === 'gate').map((r: any) => r.a);
  rec.wards = wardsOf(rows).length; rec.wardMedHa = med(wardsOf(rows)); rec.insideMedHa = med(ins.map((r: any) => r.a)); rec.townMedHa = med(rows.map((r: any) => r.a));
  rec.lastLandHa = r2((last.boundary.addedCm2 ?? 0) / HA); rec.askedHa = r2(last.boundary.landCm2 / HA);
  // what the boundary holds outside the last wall, by owner
  if (wall !== undefined) {
    const by: Record<string, number> = {};
    for (let f = 0; f < p.slots.face[1].top; f++) {
      if (!K.isFaceLive(p, 1, f)) continue;
      const o = T.ownerOfL1(p, f); const par = p.faces[1].parent[f]; const wet = par >= 0 && p.faces[0].owner[par] >= 0 && water.has(K.idOf(p, p.faces[0].owner[par]));
      if (inside(wall, f)) { if (o === s6.hinterland && !wet) { by.hinterInWall = (by.hinterInWall ?? 0) + areaOf(f); (rec.inWallPieces ??= []).push([Math.round(areaOf(f) / 1e4), K.faceRings(p, 1, f)[0].length, Math.round(Math.max(...K.faceRings(p, 1, f)[0].map((q: any) => T.ringDist(s6.perimeter, q))) / 100), Math.round(Math.max(...K.faceRings(p, 1, f)[0].map((q: any) => T.ringDist(wall, q))) / 100)]); } continue; }
      const rr = K.faceRings(p, 1, f); if (rr.length === 0) continue;
      if (!rr[0].every((q: any) => T.insidePoly(s6.perimeter, q) || T.ringDist(s6.perimeter, q) < 60)) continue;
      const c = wet ? 'water' : o === null ? 'null' : ids.has(o) ? 'district' : o === s6.hinterland ? 'hinterland' : o.split(':')[0];
      // a face whose vertices all lie on the ring may lie outside it: its widest inner point
      const mids = rr[0].map((q: any, i: number) => { const w = rr[0][(i + 1) % rr[0].length]; return { x: (q.x + w.x) / 2, y: (q.y + w.y) / 2 }; });
      if (c === 'hinterland' && !mids.concat(rr[0]).some((q: any) => T.ringDist(s6.perimeter, q) > 60 && T.insidePoly(s6.perimeter, q))) { by.edgeHinter = (by.edgeHinter ?? 0) + areaOf(f); continue; }
      by[c] = (by[c] ?? 0) + areaOf(f);
    }
    rec.beyondWallHa = Object.fromEntries(Object.entries(by).map(([k, v]) => [k, Math.round(v / 1e4) / 1e4]));
    // the last wall's outer strip: how much of its outer edge lies against a district, and how far that is from a main road
    const cls = new Map(st.ways.map((w: any) => [w.id, w.class]));
    const E = T.edgesL1(p);
    const main = E.filter((e: any) => e.rows.some((r: any) => r.role === 'way' && ['primary', 'through'].includes(cls.get(r.entity) as string)));
    const sd = (q: any, a: any, b: any) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy; const t = l === 0 ? 0 : Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / l)); return Math.hypot(a.x + t * dx - q.x, a.y + t * dy - q.y); };
    let touch = 0, edge = 0, farthest = 0;
    for (const e of E) {
      const o = [T.ownerOfL1(p, e.left), T.ownerOfL1(p, e.right)];
      const k = o.findIndex((x: any) => x !== null && /^wall_strip:.*-outer/.test(x)); if (k < 0 || o[0] === o[1]) continue;
      const mid = { x: (e.a.x + e.b.x) / 2, y: (e.a.y + e.b.y) / 2 };
      if (T.insidePoly(wall, mid) || T.ringDist(wall, mid) < 100) continue;
      const l = Math.hypot(e.a.x - e.b.x, e.a.y - e.b.y); edge += l;
      if (o[1 - k] === null || !ids.has(o[1 - k])) continue;
      touch += l; let d = Infinity; for (const m of main) d = Math.min(d, sd(mid, m.a, m.b)); farthest = Math.max(farthest, d);
    }
    rec.strip = { edgeM: Math.round(edge / 100), touchedM: Math.round(touch / 100), farthestFromRoadM: Math.round(farthest / 100) };
    // Q305: the perimeter inside a main road's corridor, sampled each metre
    const half = new Map(st.ways.map((w: any) => [w.id, (typeof w.width === 'number' ? w.width : Math.max(...w.width.values)) / 2]));
    const C = 5000; const cells = new Map<string, any[]>();
    for (const m of main) { const h = Math.max(...m.rows.filter((r: any) => r.role === 'way').map((r: any) => half.get(r.entity) ?? 0)); for (let x = Math.floor(Math.min(m.a.x, m.b.x) / C) - 1; x <= Math.floor(Math.max(m.a.x, m.b.x) / C) + 1; x++) for (let y = Math.floor(Math.min(m.a.y, m.b.y) / C) - 1; y <= Math.floor(Math.max(m.a.y, m.b.y) / C) + 1; y++) { const kk = `${x},${y}`; (cells.get(kk) ?? cells.set(kk, []).get(kk)!).push([m, h]); } }
    let inM = 0, run = 0, longest = 0, runs = 0;
    const ring = s6.perimeter;
    for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length]; const l = Math.hypot(b.x - a.x, b.y - a.y); const n = Math.max(1, Math.round(l / 100)); for (let j = 0; j < n; j++) { const t = (j + 0.5) / n; const q = { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }; const hit = (cells.get(`${Math.floor(q.x / C)},${Math.floor(q.y / C)}`) ?? []).some(([m, h]) => sd(q, m.a, m.b) < h); if (hit) { inM += l / n; run += l / n; longest = Math.max(longest, run); } else { if (run > 0) runs++; run = 0; } } }
    rec.q305 = { inCorridorM: Math.round(inM / 100), longestM: Math.round(longest / 100), runs };
  }
  if (opt.s8 !== undefined) {
    const inf = out.model.data.get('infill'); const blocks = out.model.data.get('blocks');
    rec.s8 = { refused: inf?.report.refused.length, blocks: blocks?.length };
  }
}

if (s6 !== undefined) {
  const p = out.model.plats.get('ground/0'); const g5 = out.model.data.get('s5.growth'); const wall = g5.stages.filter((x: any) => x.wall !== null).at(-1)?.wall;
  const at = (role: string, id: string, o: number) => { const rows = K.rowsOfKey(p, K.roleIdOf(role), K.handleOf(p, id), o); if (!rows.length) return null; const v = K.rowElement(p, rows[0]); return { x: p.vertices.x[v], y: p.vertices.y[v] }; };
  const drop = new Set(s6.report.seedsDropped); const { wardLimit } = await import(`${root}/packages/layout/src/districts/law.ts`);
  const gates = out.model.data.get('gates').filter((x: any) => x.kind === 'main').map((x: any) => ({ id: x.id, q: at('gate', x.id, 0) })).filter((x: any) => x.q);
  const ward = s6.grow.grown.filter((d: any) => ['gate', 'bridgehead'].includes(d.seed.kind)).length;
  rec.heads = { limit: wardLimit(s6.report.nd), ward, ends: out.model.data.get('bridges').filter((b: any) => b.state === 'built').flatMap((b: any) => [0, 1].map((o) => { const q = at('deck_end', b.id, o); if (!q) return null; const near = gates.map((x: any) => [Math.round(Math.hypot(x.q.x - q.x, x.q.y - q.y) / 100), x.id, drop.has(x.id) ? 'dropped' : 'ward']).sort((a: any, c: any) => a[0] - c[0])[0]; return { id: `${b.id}/end:${o}`, dropped: drop.has(`${b.id}/end:${o}`), side: T.insidePoly(wall, q) ? 'in' : 'out', wallM: Math.round(T.ringDist(wall, q) / 100), gate: near }; }).filter(Boolean)) };
}
console.log(JSON.stringify(rec));
process.exit(0);
