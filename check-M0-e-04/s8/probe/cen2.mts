// cen.mts <plat root> <kind> <seed> [key=value ...] -> one JSON line (check/M0-e-04-close-s8, the checker's own census probe).
// S1 to S6 whole (S8 left out); refusals and bugs of every stage, S6's report, and the checker's own properties read from the arena.
import { createHash } from 'node:crypto';
const [root, kind, seedText, ...rest] = process.argv.slice(2);
const opt: Record<string, string> = Object.fromEntries(rest.map((x) => x.split('=')));
const seed = Number(seedText);
const L = await import(`${root}/packages/layout/src/index.ts`);
const F = await import(`${root}/packages/layout/test/growth/s5ab/sitefix.ts`);
const K = await import(`${root}/packages/kernel/src/index.ts`);
const base: Record<string, any> = { flat: L.FLAT_BLUEPRINT, river: L.RIVER_BLUEPRINT, relief60: F.RELIEF_60, relief3000: F.RELIEF_3000 };
let bp: any = { ...base[kind] };
if (opt.area !== undefined) bp.size = { ...bp.size, areaHa: Number(opt.area) };
if (opt.test !== undefined) bp = F.testSized(bp);
if (opt.south !== undefined) bp.site = { ...bp.site, river: { inflowBearingCdeg: 18000, mouth: 'none' } };
if (opt.rings === 'drawn') bp.rings = 'drawn';
const name = [kind, seed, ...rest].join(' ');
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
product.stages.splice(product.stages.findIndex((s: any) => K.stageText(s.id) === 'S8'), 1);
// every stage's refusal, with its code
const refusals: string[] = [];
product.stages.forEach((st: any, i: number) => {
  product.stages[i] = { ...st, run: (inp: any, c: any) => { const r = st.run(inp, c); if (!r.ok) refusals.push(`${K.stageText(st.id)} ${r.code} ${String(r.detail).slice(0, 160)}`); return r; } };
});
let out: any;
try { out = L.run(registry, { ...bp, seed }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] }); } catch (e) { console.log(JSON.stringify({ name, threw: String(e).slice(0, 300) })); process.exit(0); }
const rec: any = { name, bugs: out.report.bugs.map((b: any) => `${b.stage} ${b.cls}`), refusals, s6warn: out.report.stages.find((s: any) => s.name === 'S6')?.warnings ?? null };
const s6 = out.model.data.get('s6');
const st = out.model.data.get('s5.growth');
if (s6 !== undefined && st !== undefined) {
  const p = out.model.plats.get('ground/0');
  const last = st.stages[st.lastWithLand - 1];
  const walls = st.stages.filter((x: any) => x.wall !== null).map((x: any) => x.wall);
  const wall = walls.at(-1);
  rec.ribbon = last.boundary.ribbon === true; rec.walls = walls.length;
  const R = s6.report;
  Object.assign(rec, { landHa: Math.round(R.landHa * 100) / 100, nd: R.nd, districts: R.districts, apart: R.apart ?? null, leftOpen: R.leftOpen ?? null, unowned: R.unowned, dropped: R.seedsDropped, workCut: R.workCut, scraps: R.scraps });
  // geometry of my own
  const inPoly = (ring: any[], q: any): boolean => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if ((a.y > q.y) !== (b.y > q.y) && q.x < ((b.x - a.x) * (q.y - a.y)) / (b.y - a.y) + a.x) c = !c; } return c; };
  const dSeg = (q: any, a: any, b: any): number => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy; const t = l === 0 ? 0 : Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / l)); return Math.hypot(a.x + t * dx - q.x, a.y + t * dy - q.y); };
  const dRing = (ring: any[], q: any): number => { let d = Infinity; for (let i = 0; i < ring.length; i += 1) d = Math.min(d, dSeg(q, ring[i], ring[(i + 1) % ring.length])); return d; };
  const samples = (f: number): any[] => K.faceRings(p, 1, f).flatMap((r: any[]) => r.flatMap((a: any, i: number) => [a, { x: (a.x + r[(i + 1) % r.length].x) / 2, y: (a.y + r[(i + 1) % r.length].y) / 2 }]));
  const farIn = (ring: any[], f: number): { inside: boolean; d: number } => { let best: any = null, bd = -1; for (const q of samples(f)) { const d = dRing(ring, q); if (d > bd) { bd = d; best = q; } } return { inside: inPoly(ring, best), d: bd }; };
  const area2 = (r: any[]): number => { let s = 0; for (let i = 0; i < r.length; i += 1) { const a = r[i], b = r[(i + 1) % r.length]; s += a.x * b.y - b.x * a.y; } return s; };
  const areaOf = (f: number): number => K.faceRings(p, 1, f).reduce((s: number, r: any[]) => s + area2(r) / 2, 0);
  const ownerOf = (f: number): string | null => { const h = p.faces[1].owner[f]; return h >= 0 ? K.idOf(p, h) : null; };
  const water = new Set((out.model.data.get('water')?.bodies ?? []).map((b: any) => b.id));
  const wet = (f: number): boolean => { const par = p.faces[1].parent[f]; return par >= 0 && p.faces[0].owner[par] >= 0 && water.has(K.idOf(p, p.faces[0].owner[par])); };
  const ids = new Set(s6.districts.map((d: any) => d.id));
  const area = new Map<string, number>(); const sides = new Map<string, Set<boolean>>();
  let hinterInPerimCm2 = 0, hinterInPerimFaces = 0, landNoOwnerInPerim = 0, hinterInWallCm2 = 0;
  const owners: [number, number, string][] = [];
  for (let f = 0; f < p.slots.face[1].top; f += 1) {
    if (!K.isFaceLive(p, 1, f)) continue;
    const o = ownerOf(f); const a = areaOf(f);
    owners.push([f, Math.round(a), o ?? '']);
    if (o !== null && ids.has(o)) {
      area.set(o, (area.get(o) ?? 0) + a);
      if (wall !== undefined) { const s = sides.get(o) ?? new Set<boolean>(); s.add(farIn(wall, f).inside); sides.set(o, s); }
      continue;
    }
    if (wet(f)) continue;
    const per = farIn(s6.perimeter, f);
    if (per.inside && per.d > 2) {
      if (o === s6.hinterland) { hinterInPerimCm2 += a; hinterInPerimFaces += 1; if (wall !== undefined && farIn(wall, f).inside) hinterInWallCm2 += a; }
      else if (o === null || /^land:/.test(o)) landNoOwnerInPerim += 1;
    }
  }
  rec.twoSided = [...sides].filter(([, s]) => s.size > 1).length;
  const outIds = [...sides].filter(([, s]) => s.has(false) && s.size === 1).map(([id]) => id);
  const inIds = wall === undefined ? [...ids] : [...sides].filter(([, s]) => s.has(true) && s.size === 1).map(([id]) => id);
  rec.inside = inIds.length; rec.outside = outIds.length;
  rec.leastOutM2 = outIds.length === 0 ? null : Math.round(Math.min(...outIds.map((id) => area.get(id) as number)) / 1e4);
  rec.leastM2 = Math.round(Math.min(...[...area.values()]) / 1e4);
  rec.noFace = s6.districts.filter((d: any) => !area.has(d.id)).length;
  rec.hinterInPerimM2 = Math.round(hinterInPerimCm2 / 1e4); rec.hinterInPerimFaces = hinterInPerimFaces; rec.hinterInWallM2 = Math.round(hinterInWallCm2 / 1e4); rec.landNoOwnerInPerim = landNoOwnerInPerim;
  // the seeds: every district of `apart` a leftover's; every seed that is no leftover outside `apart`; wards against the law
  const alive = s6.grow.grown.filter((d: any) => d.mergedInto < 0);
  const ap = new Set(R.apart ?? []);
  rec.apartKinds = [...new Set(alive.filter((d: any) => ap.has(d.seed.order)).map((d: any) => d.seed.kind))];
  rec.seededApart = s6.grow.grown.filter((d: any) => d.seed.kind !== 'leftover' && ap.has(d.seed.order)).length;
  rec.kindsInside = Object.fromEntries([...new Set(alive.filter((d: any) => !ap.has(d.seed.order)).map((d: any) => d.seed.kind))].map((k: any) => [k, alive.filter((d: any) => !ap.has(d.seed.order) && d.seed.kind === k).length]));
  rec.aliveOrderIsDistrictOrder = alive.length === s6.districts.length;
  rec.apartOutIds = alive.map((d: any, i: number) => [ap.has(d.seed.order), outIds.includes(s6.districts[i].id)]).filter(([a, b]: boolean[]) => a !== b).length;
  rec.maxOutHa = outIds.length === 0 ? null : Math.round(Math.max(...outIds.map((id) => area.get(id) as number)) / 1e6) / 100;
  rec.bandHa = R.bandHa;
  // the perimeter against the last boundary: the largest distance of a perimeter vertex from the boundary, and the least (cm)
  const b = last.boundary.set.outline;
  const ds = s6.perimeter.map((q: any) => dRing(b, q));
  rec.perimDist = [Math.round(Math.min(...ds)), Math.round(Math.max(...ds))];
  rec.perimIsBoundary = JSON.stringify(s6.perimeter) === JSON.stringify(L.mergeCollinear(b));
  // the output's digest: districts, seams, quarters, typing, perimeter, hinterland and every L1 face's owner (the report left out: its shape grew)
  const h = createHash('sha256');
  h.update(JSON.stringify([s6.perimeter, s6.hinterland, s6.districts, s6.seams, s6.quarters, s6.typing, owners]));
  rec.digest = h.digest('hex').slice(0, 16);
  rec.reportDigest = createHash('sha256').update(JSON.stringify([R.landHa, R.nd, R.bandHa, R.seeds, R.seedsDropped, R.leftovers, R.merges, R.belowFloor, R.nq, R.districts, R.unowned, R.scraps, R.work, R.workCut])).digest('hex').slice(0, 16);
}
console.log(JSON.stringify(rec));
process.exit(0);
