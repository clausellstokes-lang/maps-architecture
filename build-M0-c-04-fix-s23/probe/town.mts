// usage: tsx --conditions=plat-source town.mts <out.jsonl> <fam:seed>...   run with cwd = the copy's plat; ROOT env = the copy
import { appendFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
const ROOT = process.cwd();
const im = (p: string): Promise<any> => import(pathToFileURL(`${ROOT}/${p}`).href);
const { FLAT_BLUEPRINT, RIVER_BLUEPRINT, HA_CM2 } = await im('packages/layout/src/index.ts');
const { deriveThroughS5, RELIEF_60, RELIEF_3000 } = await im('packages/layout/test/growth/s5ab/sitefix.ts');
const { insideRing, distToSegment2 } = await im('packages/layout/src/siting/geom.ts');
const { distToRing } = await im('packages/layout/src/enceinte/plane.ts');
const { wayLines } = await im('packages/layout/src/growth/boundary.ts');
type XY = { x: number; y: number };
const dist = (a: XY, b: XY) => Math.hypot(a.x - b.x, a.y - b.y);
const FAM: Record<string, [any, 'default' | 'coarse']> = {
  flat: [{ ...FLAT_BLUEPRINT, rings: 'drawn' }, 'default'], river: [{ ...RIVER_BLUEPRINT, rings: 'drawn' }, 'default'],
  r60: [{ ...RELIEF_60, rings: 'drawn' }, 'default'], r60c: [{ ...RELIEF_60, rings: 'drawn' }, 'coarse'], r3000: [{ ...RELIEF_3000, rings: 'drawn' }, 'default'],
  small: [{ ...RIVER_BLUEPRINT, size: { ...RIVER_BLUEPRINT.size, areaHa: 400 }, walledHa: 30, rings: 'drawn' }, 'default'],
  smallflat: [{ ...FLAT_BLUEPRINT, size: { ...FLAT_BLUEPRINT.size, areaHa: 400 }, walledHa: 30, rings: 'drawn' }, 'default'],
};
const dg = (x: unknown) => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 12);
const ha = (n: number) => +(n / HA_CM2).toFixed(2);
const [out, ...towns] = process.argv.slice(2);
const along = (l: readonly XY[], step: number, closed = false): XY[] => l.slice(closed ? 0 : 1).flatMap((b0, i) => { const a = closed ? b0 : l[i], b = closed ? l[(i + 1) % l.length] : b0; const n = Math.max(1, Math.ceil(dist(a, b) / step)); return Array.from({ length: n }, (_, k) => ({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n })); });
for (const t of towns) {
  const [fam, s] = t.split(':'); const [bp, cfg] = FAM[fam];
  for (const k of ['J1', 'J2', 'J3', 'J5', 'J6', 'JT']) (globalThis as any)[k] = [];
  const t0 = Date.now();
  let rec: any = { town: t };
  try {
    const { bugs, growth: g } = deriveThroughS5(bp, Number(s), cfg);
    rec.ms = Date.now() - t0; rec.bugs = bugs;
    if (g !== undefined) {
      const l = g.slice.lattice, { points } = l, n = points.length;
      const p = g.kernel.plat(g.key);
      const vs = (role: string, entity: string) => { const r = g.kernel.resolve({ role, entity }, g.key); return r.view === 'vertices' ? r.vertices.map((v: number) => ({ x: p.vertices.x[v], y: p.vertices.y[v] })) : []; };
      const walls = g.stages.filter((x: any) => x.wall !== null).map((x: any) => x.wall as XY[]);
      const gates = g.stages.flatMap((x: any) => x.gates.filter((q: any) => q.kind === 'main').flatMap((q: any) => vs('gate', q.id)));
      rec.walls = walls.length;
      const inWall = walls.map((w: XY[]) => { let c = 0; for (let i = 0; i < n; i += 1) if (l.interior[i] === 1 && l.water[i] === 0 && insideRing(w, points[i])) c += 1; return ha(c * l.cellAreaCm2); });
      rec.inWall = inWall;
      const asked = g.slice.site.land.stagesHa; let cum = 0; const cumHa = asked.map((h: number) => +(cum += h).toFixed(2)); rec.asked = cumHa;
      rec.stages = g.stages.slice(1).map((x: any) => ({ k: x.k, walled: x.walled, folded: x.foldedInto, n: x.count.n, c: x.crossings.length, gates: x.gates.length, roads: x.roads.length, forked: x.roads.filter((r: any) => r.forked).length, unserved: x.unserved.map((u: any) => u.why), short: x.short,
        shared: x.shared && { why: x.shared.why, one: x.shared.oneGate, len: x.shared.stretches.map((q: any) => [Math.round(q.lengthCm / 100), ...q.wedgesCdeg.map((c: number) => Math.round(c / 100))]), waists: x.shared.waists.length, asked: ha(x.shared.land.askedCm2), added: ha(x.shared.land.addedCm2), held: +(x.shared.land.heldCm2 / x.shared.land.askedCm2).toFixed(4) },
        course: x.trace?.traced?.report?.course && { laid: x.trace.traced.report.course.laid, why: x.trace.traced.report.course.why, more: x.trace.traced.report.course.furtherCrossings },
        land: x.boundary && [ha(x.boundary.landCm2), ha(x.boundary.askedCm2), ha(x.boundary.looseCm2 ?? 0)], capped: x.boundary?.capped,
        dEdge: x.boundary && dg(x.boundary.set.outline), dSel: x.boundary && dg([...x.boundary.set.selected].join('')), dWall: x.wall && dg([x.wall, x.gates, x.trace?.strips]), dRoads: dg(x.roads.map((r: any) => [r.way.id, r.points])) }));
      rec.dWays = dg(wayLines(g.kernel, g.ways.map((w: any) => w.id), g.key));
      if (walls.length > 1) {
        const near = along(walls[1], 500, true).map((q) => distToRing(q, walls[0])); rec.least = Math.round(Math.min(...near)); rec.nearM = near.filter((d) => d < 15_000 && d > 100).length * 5; rec.held = +(inWall[1] / cumHa[1]).toFixed(4);
      }
      // the ground outside the last wall
      const wall = walls.at(-1); const lastWalled = g.stages.filter((x: any) => x.wall !== null).at(-1); const last = g.stages[g.lastWithLand - 1];
      if (last.wall === null && wall !== undefined) {
        const beyond = (sel: Uint8Array) => Uint8Array.from(sel, (v, i) => (v === 1 && l.interior[i] === 1 && l.water[i] === 0 && !insideRing(wall, points[i], true) ? 1 : 0));
        const pieces = (on: Uint8Array): number[][] => { const seen = new Uint8Array(n); const o: number[][] = []; for (let i = 0; i < n; i += 1) { if (on[i] !== 1 || seen[i]) continue; const q = [i]; seen[i] = 1; for (let j = 0; j < q.length; j += 1) for (let d = 0; d < 6; d += 1) { const v = l.adjacency[6 * q[j] + d]; if (v >= 0 && on[v] === 1 && !seen[v]) { seen[v] = 1; q.push(v); } } o.push(q); } return o; };
        const early = new Set<number>([...g.outward, ...g.stages.filter((x: any) => x.k < last.k).flatMap((x: any) => x.roads)].flatMap((c: any) => c.nodes));
        const late = new Set<number>([...early, ...last.roads.flatMap((c: any) => c.nodes)]);
        const mid = (q: number[]) => [Math.round(q.reduce((a, u) => a + points[u].x, 0) / q.length / 100), Math.round(q.reduce((a, u) => a + points[u].y, 0) / q.length / 100)];
        const nearest = (q: XY) => { let b = -1, bd = Infinity; const r = l.spacingCm; for (let i = 0; i < n; i += 1) { const dx = points[i].x - q.x; if (dx > r || dx < -r) continue; const dy = points[i].y - q.y; const d = dx * dx + dy * dy; if (d < bd) { bd = d; b = i; } } return b; };
        const sel = last.boundary.set.selected; const encl = lastWalled.boundary.set.selected as Uint8Array;
        const main = new Set(g.ways.filter((w: any) => w.class === 'primary' || w.class === 'through').map((w: any) => w.id));
        const un = pieces(beyond(encl)).filter((q) => q.length * l.cellAreaCm2 >= 0.5 * HA_CM2 && !q.some((u) => early.has(u)));
        const streets = g.ways.filter((w: any) => !main.has(w.id) && w.growthStage < last.k);
        rec.encl = un.map((q) => { const set = new Set(q); const held = q.filter((u) => sel[u] === 1).length; const [x0, x1, y0, y1] = [Math.min(...q.map((u) => points[u].x)) - 3000, Math.max(...q.map((u) => points[u].x)) + 3000, Math.min(...q.map((u) => points[u].y)) - 3000, Math.max(...q.map((u) => points[u].y)) + 3000];
          const st = wayLines(g.kernel, streets.map((w: any) => w.id), g.key).filter((w: any) => w.runs.some((r: any) => along(r.points, 1000).some((c) => c.x > x0 && c.x < x1 && c.y > y0 && c.y < y1 && set.has(nearest(c))))).map((w: any) => w.way);
          let wet = 0; for (const u of q) for (let d = 0; d < 6; d += 1) { const v = l.adjacency[6 * u + d]; if (v >= 0 && encl[v] === 1 && l.water[v] === 1) wet += 1; }
          return { ha: ha(q.length * l.cellAreaCm2), still: ha(held * l.cellAreaCm2), at: mid(q), streets: st, wet }; });
        const lanes = (last.boundary.lanes ?? []) as any[];
        rec.bare = pieces(beyond(sel)).filter((q) => q.length * l.cellAreaCm2 >= 0.5 * HA_CM2 && !q.some((u) => late.has(u))).map((q) => { const set = new Set(q); const lane = lanes.filter((x) => along(x.line, 1000).some((c) => set.has(nearest(c)))).map((x) => x.kind); return { ha: ha(q.length * l.cellAreaCm2), at: mid(q), encl: ha(q.filter((u) => encl[u] === 1).length * l.cellAreaCm2), lane, from: [...new Set(q.map((u) => last.boundary.source.from?.[u]))].slice(0, 5) }; });
        let tot = 0, outN = 0; for (let i = 0; i < n; i += 1) if (sel[i] === 1 && l.interior[i] === 1 && l.water[i] === 0) { tot += 1; if (!insideRing(wall, points[i], true)) outN += 1; }
        const loose = last.boundary.looseCm2 ?? 0; rec.outside = +((outN * l.cellAreaCm2 + loose) / (tot * l.cellAreaCm2 + loose)).toFixed(4);
        rec.wallHoldsShare = +(1 - rec.inWall.at(-1) / cumHa.at(-1)).toFixed(4);
        rec.landOff = +((last.boundary.landCm2 + loose - last.boundary.askedCm2) / l.cellAreaCm2).toFixed(2);
        // wet nodes of the outline's selection outside the wall with no dry neighbour selected
        let arm = 0; for (let i = 0; i < n; i += 1) if (sel[i] === 1 && l.water[i] === 1 && !insideRing(wall, points[i], true)) { let dry = false; for (let d = 0; d < 6; d += 1) { const v = l.adjacency[6 * i + d]; if (v >= 0 && sel[v] === 1 && l.water[v] === 0) dry = true; } if (!dry) arm += 1; } rec.arm = arm;
      }
      let metres = 0; for (const x of g.stages) for (const r of x.roads) for (const q of along(r.points, 200)) if (walls.some((w: XY[]) => distToRing(q, w) < 1_500) && gates.every((e: XY) => dist(q, e) > 6_000)) metres += 2; rec.metres = metres;
    }
    for (const k of ['J1', 'J2', 'J3', 'J5', 'J6', 'JT']) if ((globalThis as any)[k].length > 0) rec[k] = (globalThis as any)[k];
  } catch (e) { rec.error = String((e as Error).stack ?? e).slice(0, 600); rec.ms = Date.now() - t0; }
  appendFileSync(out, JSON.stringify(rec) + '\n');
}
