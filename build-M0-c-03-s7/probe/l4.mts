// s4.mts <plat> <store> <family> <seed>...: one JSON a town through S4 (resumable)
import { existsSync, mkdirSync, writeFileSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [plat, store, family, ...seeds] = process.argv.slice(2);
const L: any = await import(`${plat}/packages/layout/src/index.ts`);
const K: any = await import(`${plat}/packages/kernel/src/index.ts`);
const river = L.RIVER_BLUEPRINT; const flat = L.FLAT_BLUEPRINT;
const relief60 = { ...river, site: { relief: 'rolling', river: river.site.river ?? null }, terrain: 'base' };
const relief3000 = { ...river, site: { relief: 'hilly', primitives: [{ kind: 'hill', at: { x: 0, y: 0 }, radiusM: 1200, heightM: 3000 }], river: river.site.river ?? null }, terrain: 'base' };
const test = (b: any) => ({ ...b, size: { ...b.size, areaHa: 900 }, walledHa: 30 });
const FAM: Record<string, any> = { flat, river, relief60, relief3000, relief60t: test(relief60), rivert: test(river), flatt: test(flat),
  flat240: { ...flat, size: { ...flat.size, areaHa: 240 }, walledHa: 220 },
  smallriver: { ...river, size: { ...river.size, areaHa: 30 }, walledHa: 6 } };
const bp = FAM[family];
// l4: the run of a road's points within 60 m of a side counted back from its end (ends.py's measure), its last piece, and whether its last node stands over water
const more = (q: any, b: number[], s: any): any => {
  const pts = q.points.map((p: any) => p.at); const ins = (p: any) => Math.min(p.x - b[0], b[2] - p.x, p.y - b[1], b[3] - p.y);
  let run = 0; for (let i = pts.length - 1; i > 0; i -= 1) { if (ins(pts[i - 1]) > 6000) break; run += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); }
  const z = pts.length - 1; const w = q.points.findIndex((p: any) => p.pin === undefined && p.held !== true);
  const node = [z, z - 1].map((i) => s.lattice.points.findIndex((p: any) => p.x === pts[i].x && p.y === pts[i].y)).find((i) => i !== -1) ?? -1;
  return { run: Math.round(run), last: Math.round(Math.hypot(pts[z].x - pts[z - 1].x, pts[z].y - pts[z - 1].y)), overWater: node === -1 ? null : s.lattice.water[node], lastPins: [q.points[z - 1].pin ?? null, q.points[z].pin ?? null], free: w };
};
mkdirSync(`${store}/${family}`, { recursive: true });
for (const seed of seeds) {
  const out = `${store}/${family}/${seed}.json`; if (existsSync(out)) continue;
  const reg = L.createRegistry(); L.registerBase(reg); const details: string[] = [];
  const pr = reg.products.get('base');
  pr.stages.splice(0, pr.stages.length, ...pr.stages.map((s: any) => (['S1', 'S3', 'S4'].includes(K.stageText(s.id)) ? Object.freeze({ ...s, run: (...a: any[]) => { const q = s.run(...a); if (!q.ok) details.push(`${K.stageText(s.id)} ${q.code} ${q.detail}`); return q; } }) : Object.freeze({ ...s, run: () => K.ok({}) }))));
  const rec: any = { family, seed: Number(seed) };
  try {
    const r = L.run(reg, { ...bp, seed: Number(seed) }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
    rec.bugs = r.report.bugs.map((b: any) => JSON.stringify(b).slice(0, 400)); rec.details = details;
    const s = r.model.data.get('s3.slice'); const s4 = r.model.data.get('s4');
    if (s !== undefined) {
      const xs = s.site.frameRing.map((p: any) => p.x); const ys = s.site.frameRing.map((p: any) => p.y);
      const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
      rec.gates = s.gates.length;
      if (s4 !== undefined) {
        const plats = r.model.plats.get('ground/0'); const border = new Set<number>();
        for (let h = 0; h < 2 * plats.slots.pair.top; h += 2) { if (!K.isHalfEdgeLive(plats, h)) continue; if (K.rowsOn(plats, 'edge', h).some((q: any) => K.rowKey(plats, q).role === 'border')) { border.add(plats.halfEdges.origin[h]); border.add(K.dest(plats, h)); } }
        const onBorder = new Set([...border].map((v) => `${plats.vertices.x[v]},${plats.vertices.y[v]}`));
        rec.unserved = s4.report.unserved; rec.rungs = s4.report.rungs; rec.unsmoothed = s4.report.unsmoothed; rec.offGate = s4.report.offGate;
        rec.merges = s4.report.merges.length; rec.keptGate = s4.report.keptApart.filter((x: any) => x.why === 'gate' && x.distanceCm < 100).length; rec.keptCrossing = s4.report.keptApart.filter((x: any) => x.why === 'crossing').length;
        rec.out = s4.routes.filter((q: any) => q.part === 'outward').map((q: any) => { const e = q.points[q.points.length - 1]; const inset = Math.min(e.at.x - box[0], box[2] - e.at.x, e.at.y - box[1], box[3] - e.at.y); const outside = q.points.filter((p: any) => p.at.x < box[0] || p.at.x > box[2] || p.at.y < box[1] || p.at.y > box[3]).length; return { id: q.id, end: [e.at.x, e.at.y], inset, on: onBorder.has(`${e.at.x},${e.at.y}`), bearing: q.to.bearingCdeg, gate: s.gates.find((g: any) => `gate:${g.ordinal}` === q.id.split('/')[0]).bearingCdeg, outside, spans: q.spans.length, n: q.points.length, ...more(q, box, s) }; });
        rec.nodes = s4.outward ?? null;
        const own = s.routes.map((q: any) => [q.ordinal, q.nodes[q.nodes.length - 1]]); rec.own = own;
        rec.rim = own.map(([o, n]: any) => { const p = s.lattice.points[n]; return [o, p.x, p.y]; });
        rec.digest = createHash('sha256').update(JSON.stringify([s4.routes, s4.spines, s4.network])).digest('hex').slice(0, 16);
        rec.arena = r.report.digest ?? null;
      }
      rec.s3 = createHash('sha256').update(JSON.stringify([s.routes.map((q: any) => q.nodes), s.gates])).digest('hex').slice(0, 16);
    }
  } catch (e) { rec.threw = String((e as any)?.stack ?? e).slice(0, 700); }
  writeFileSync(`${out}.new`, JSON.stringify(rec)); renameSync(`${out}.new`, out);
}
