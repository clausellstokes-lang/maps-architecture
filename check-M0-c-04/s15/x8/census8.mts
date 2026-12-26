// census.mts <plat dir> <family[:size]> <seed> <S6|S8> <out file> — check/M0-c-04-close-s15's own census: one derivation, one JSON record.
// Families: flat, river, relief-60 (their walls drawn); ':test' = 900 ha frame, 30 ha walled; ':240' / ':300' / ':400' = that frame.
import { writeFileSync } from 'node:fs';

const [plat, name, seedS, upTo, file] = process.argv.slice(2);
const seed = Number(seedS);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
const CAP: any = await import(`${plat}/packages/layout/src/growth/capacity.ts`);
const BND: any = await import(`${plat}/packages/layout/src/growth/boundary.ts`);

type Pt = { x: number; y: number };
const HA = 1e8;
const segD = (p: Pt, a: Pt, b: Pt): number => {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
};
const lineD = (p: Pt, line: readonly Pt[], closed: boolean): number => {
  let d = Infinity;
  for (let i = closed ? 0 : 1; i < line.length; i += 1) d = Math.min(d, segD(p, line[i === 0 ? line.length - 1 : i - 1], line[i]));
  return d;
};
const stepped = (line: readonly Pt[], closed: boolean, cm: number): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i + (closed ? 0 : 1) < line.length; i += 1) {
    const [a, b] = [line[i], line[(i + 1) % line.length]];
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / cm));
    for (let k = 0; k <= n; k += 1) out.push({ x: a.x + (k / n) * (b.x - a.x), y: a.y + (k / n) * (b.y - a.y) });
  }
  return out;
};
const inRing = (ring: readonly Pt[], p: Pt): boolean => {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [a, b] = [ring[i], ring[j]];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) c = !c;
  }
  return c;
};
const area = (ring: readonly Pt[]): number => {
  let s = 0;
  for (let i = 0; i < ring.length; i += 1) s += ring[i].x * ring[(i + 1) % ring.length].y - ring[(i + 1) % ring.length].x * ring[i].y;
  return Math.abs(s) / 2;
};
/** The least distance between two lines, read at every 2 m of each. */
const apart = (a: readonly Pt[], aClosed: boolean, b: readonly Pt[], bClosed: boolean): number => {
  let d = Infinity;
  for (const p of stepped(a, aClosed, 200)) d = Math.min(d, lineD(p, b, bClosed));
  for (const p of stepped(b, bClosed, 200)) d = Math.min(d, lineD(p, a, aClosed));
  return d;
};

function bpOf(): any {
  const [fam, size] = name.split(':');
  let bp: any = fam === 'flat' ? { ...L.FLAT_BLUEPRINT } : { ...L.RIVER_BLUEPRINT };
  if (fam === 'relief-60') bp = { ...bp, site: { relief: 'rolling', river: L.RIVER_BLUEPRINT.site.river ?? null }, terrain: 'base' };
  bp.rings = 'drawn';
  if (size === 'test') bp = { ...bp, size: { ...bp.size, areaHa: 900 }, walledHa: 30 };
  else if (size !== undefined) bp = { ...bp, size: { ...bp.size, areaHa: Number(size) } };
  return bp;
}

const t0 = Date.now();
const rec: any = { name, seed, upTo };
try {
  const bp = bpOf();
  const registry = L.createRegistry();
  L.registerBase(registry);
  const stages = registry.products.get('base')?.stages ?? [];
  if (upTo === 'S6') stages.splice(stages.findIndex((s: any) => K.stageText(s.id) === 'S8'), 1);
  const out = L.run(registry, { ...bp, seed }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
  rec.ms = Date.now() - t0;
  rec.bugs = out.report.bugs.map((b: any) => `${b.stage} ${b.cls}`);
  rec.why = out.report.bugs.map((b: any) => JSON.stringify(b).slice(0, 500));
  rec.warn = {};
  for (const s of out.report.stages) if (s.warnings !== undefined && Object.keys(s.warnings).length > 0) rec.warn[s.name] = s.warnings;
  rec.keys = [...out.model.data.keys()];
  const st = out.model.data.get('s5.growth');
  if (st !== undefined) measure(st, out);
} catch (e: any) {
  rec.threw = String(e?.stack ?? e).slice(0, 1500);
}
writeFileSync(file, JSON.stringify(rec));

function measure(st: any, out: any): void {
  const last = st.stages.at(-1);
  const b = last.boundary;
  const walls = st.stages.filter((s: any) => s.wall !== null);
  const wall: Pt[] | undefined = walls.at(-1)?.wall;
  rec.stages = st.stages.length;
  rec.walls = walls.length;
  rec.lastWalled = last.walled;
  rec.folded = b === null;
  if (b === null) return;
  rec.ribbon = b.ribbon === true;
  rec.capped = b.capped;
  rec.askedHa = (b.askedCm2 - b.enclosureCm2) / HA;
  rec.addedHa = b.addedCm2 / HA;
  rec.looseHa = (b.looseCm2 ?? 0) / HA;
  const o = last.outside;
  const lanes: any[] = b.lanes ?? [];
  const loose: Pt[][] = b.loose ?? [];
  rec.lanes = { row: lanes.filter((l) => l.kind === 'row').length, cluster: lanes.filter((l) => l.kind === 'cluster').length };
  rec.loose = loose.length;
  const s5 = out.model.data.get('s5');
  const g = s5?.growth?.at(-1);
  rec.given = (g?.given ?? []).map((x: any) => x.code);
  rec.streets = g?.streets?.length;
  rec.topUp = s5?.capacity?.at(-1)?.topUp;
  rec.pruneRefused = s5?.prune?.at(-1)?.refused;
  if (o !== undefined) {
    rec.fall = o.fall;
    rec.roads = o.roads.map((r: any) => ({ place: r.place, rank: r.rank, w: r.weight, ha: r.landHa, reachM: r.reachCm / 100, farM: r.farthestCm / 100 }));
    const sum = o.roads.reduce((s: number, r: any) => s + r.landHa, 0);
    rec.bare = o.roads.filter((r: any) => r.weight === 0).length;
    rec.bareWithLand = o.roads.filter((r: any) => r.weight === 0 && r.landHa > 0).length;
    rec.weighedNoLand = o.roads.filter((r: any) => r.weight > 0 && !(r.landHa > 0)).length;
    rec.beyondReach = o.roads.filter((r: any) => r.farthestCm > r.reachCm).length;
    const parts = o.roads.map((r: any) => r.landHa / Math.max(1e-9, sum)).sort((x: number, y: number) => y - x);
    rec.largest = parts[0] ?? 0;
    rec.two = (parts[0] ?? 0) + (parts[1] ?? 0);
    rec.rankOrderOk = o.roads.every((r: any, i: number) => r.rank === i && (i === 0 || r.weight <= o.roads[i - 1].weight));
    rec.rows = { chance: o.rows.chance, stretches: o.rows.stretches.length, laid: o.rows.rows.filter((r: any) => r.dropped === null).map((r: any) => ({ stretch: r.stretch, side: r.side, fromM: r.fromCm / 100, lenM: r.lengthCm / 100, depthM: r.depthCm / 100, ha: r.landCm2 / HA, laneM: r.laneCm / 100 })), dropped: o.rows.rows.filter((r: any) => r.dropped !== null).length };
    rec.clusters = { wanted: o.clusters.wanted, stand: o.clusters.clusters.filter((c: any) => c.left === null).map((c: any) => ({ row: c.row, kind: c.kind, large: c.large, ha: c.landCm2 / HA, lenM: c.lengthCm / 100, sides: c.sides, depths: c.depthsCm, lanes: c.lanes.length, atM: c.atCm / 100 })), left: o.clusters.clusters.filter((c: any) => c.left !== null).map((c: any) => ({ row: c.row, kind: c.kind, ha: c.landCm2 / HA })), fell: o.clusters.fell.map((f: any) => `${f.kind}:${f.why}`) };
  }
  if (wall === undefined) return;
  // My own reading of the distances the text names (cm -> m), on the boundary as S5 left it.
  const outline: Pt[] = b.set.outline;
  const geo: any = {};
  geo.ringOutlineM = Math.min(Infinity, ...loose.map((r) => apart(r, true, outline, true))) / 100;
  geo.ringWallM = Math.min(Infinity, ...loose.map((r) => apart(r, true, wall, true))) / 100;
  geo.ringInOutline = loose.filter((r) => inRing(outline, r[0])).length;
  let rr = Infinity;
  for (let i = 0; i < loose.length; i += 1) for (let j = i + 1; j < loose.length; j += 1) rr = Math.min(rr, apart(loose[i], true, loose[j], true));
  geo.ringRingM = rr / 100;
  geo.ringArea = loose.reduce((s, r) => s + area(r), 0) / HA;
  // The lanes: how far a row's lane runs outside the edge; how near two given lanes of different parents' places come beyond their first 30 m.
  let off = 0;
  for (const l of lanes.filter((x) => x.kind === 'row')) for (const p of stepped(l.line, false, 500)) if (!inRing(outline, p)) off = Math.max(off, lineD(p, outline, true));
  geo.rowLaneOffEdgeM = off / 100;
  let ll = Infinity;
  for (let i = 0; i < lanes.length; i += 1) for (let j = i + 1; j < lanes.length; j += 1) {
    const [a, c] = [lanes[i].line, lanes[j].line];
    if (Math.hypot(a[0].x - c[0].x, a[0].y - c[0].y) < 3_000) continue; // two that leave one place
    ll = Math.min(ll, apart(a, false, c, false));
  }
  geo.laneLaneM = ll / 100;
  const far = (ring: readonly Pt[]): number => {
    const gates = (o?.roads ?? []).length;
    return gates;
  };
  void far;
  // The streets of the last stage: how far a vertex of one stands off the land (the edge and the rings) and the given lanes; and off the edge alone.
  if (g?.streets !== undefined) {
    const land = [outline, ...loose];
    const wl = BND.wayLines(st.kernel, g.streets.map((x: any) => x.way.id), st.key);
    let worst = 0;
    let edgeOnly = 0;
    for (const l of wl) for (const run of l.runs) for (const q of run.points) {
      if (!inRing(outline, q) && !inRing(wall, q)) edgeOnly = Math.max(edgeOnly, Math.min(lineD(q, outline, true), lineD(q, wall, true)));
      if (land.some((r) => inRing(r, q))) continue;
      worst = Math.max(worst, Math.min(...land.map((r) => lineD(q, r, true)), ...lanes.map((x: any) => lineD(q, x.line, false))));
    }
    geo.streetOffLandM = worst / 100;
    geo.streetOffEdgeAloneM = edgeOnly / 100;
  }
  rec.geo = geo;
  // S6: what each cluster's ring became — the districts that own its lattice points (5 m inside), their sampled land.
  const p = out.model.plats.get('ground/0');
  const s6 = out.model.data.get('s6');
  if (p === undefined || s6 === undefined) return;
  const at = CAP.faceLocator(p);
  const owner = (q: Pt): string => {
    const f = at(Math.round(q.x), Math.round(q.y)) ?? at(Math.round(q.x) + 1, Math.round(q.y));
    const h = f === null || f === undefined ? -1 : p.faces[1].owner[f];
    return h < 0 ? '' : K.idOf(p, h);
  };
  const ids = new Set<string>(s6.districts.map((d: any) => d.id));
  const kindOf = new Map<string, string>(s6.districts.map((d: any) => [d.id, d.kind]));
  const lat = st.slice.lattice;
  const cell = lat.cellAreaCm2;
  rec.s6 = { nd: s6.report?.nd, districts: s6.districts.length };
  const bv: any = out.model.data.get('blocks');
  const iv: any = out.model.data.get('infill');
  rec.shape = { blocks: Array.isArray(bv) ? 'array' : bv instanceof Map ? 'map' : Object.keys(bv ?? {}), infill: Array.isArray(iv) ? 'array' : Object.keys(iv ?? {}) };
  const blocks: any[] | undefined = Array.isArray(bv) ? bv : bv instanceof Map ? [...bv.values()] : ([bv?.blocks, bv?.records, bv?.all].find((x: any) => Array.isArray(x)) ?? Object.values(bv ?? {}).find((x: any) => Array.isArray(x) && x.length > 50) as any);
  rec.shape.block0 = blocks === undefined ? null : Object.keys(blocks[0] ?? {});
  rec.shape.block0v = blocks === undefined ? null : JSON.stringify(blocks[0], (k, v) => (Array.isArray(v) && v.length > 6 ? `[array ${v.length}]` : v)).slice(0, 600);
  rec.shape.infillReport = JSON.stringify(iv?.report ?? iv, (k, v) => (Array.isArray(v) && v.length > 6 ? `[array ${v.length}]` : v))?.slice(0, 800);
  const s8rep = [...out.model.data.values()].map((v: any) => v?.infill?.report).find((x: any) => x !== undefined);
  if (blocks !== undefined) rec.s8 = { blocks: blocks.length, refused: (s8rep?.refused ?? []).map((r: any) => `${r.district} ${r.code}`) };
  rec.perCluster = loose.map((ring) => {
    const inner = lat.points.filter((q: Pt) => inRing(ring, q) && lineD(q, ring, true) > 500);
    const by = new Map<string, number>();
    for (const q of inner) by.set(owner(q), (by.get(owner(q)) ?? 0) + 1);
    const ds = [...by].filter(([id]) => ids.has(id)).map(([id, n]) => ({ id, kind: kindOf.get(id), ha: (n * cell) / HA, blocks: blocks === undefined ? undefined : blocks.filter((x: any) => x.district === id).length }));
    return { ha: area(ring) / HA, points: inner.length, unowned: [...by].filter(([id]) => !ids.has(id)).reduce((s, [, n]) => s + n, 0), districts: ds };
  });
}
