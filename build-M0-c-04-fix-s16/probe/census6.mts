// census5.mts <out.jsonl> <jobs.json>: S1 to S5, one record a town, resumable
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { K, town } from './town.mts';
import { piecesBetween } from '/home/user/maps-architecture/plat/packages/layout/test/growth/s5ab/pieces.ts';
const [,, out, jobs] = process.argv;
const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter(Boolean).map((l) => JSON.stringify(JSON.parse(l).o)) : []);
const d = (p: any, a: any, b: any): number => { const ex = b.x - a.x; const ey = b.y - a.y; const t = Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / (ex * ex + ey * ey || 1))); return Math.hypot(p.x - a.x - t * ex, p.y - a.y - t * ey); };
const toRing = (p: any, r: any[]): number => { let m = Infinity; for (let i = 0; i < r.length; i += 1) m = Math.min(m, d(p, r[i], r[(i + 1) % r.length])); return m; };
const inside = (r: any[], p: any): boolean => { let w = false; r.forEach((a, i) => { const b = r[(i + 1) % r.length]; if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) w = !w; }); return w; };
const along = (r: any[], step: number): any[] => r.flatMap((a, i) => { const b = r[(i + 1) % r.length]; const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step)); return Array.from({ length: n }, (_, k) => ({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n })); });
const sha = (x: any): string => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);
for (const o0 of JSON.parse(readFileSync(jobs, 'utf8'))) {
  const o = o0; if (done.has(JSON.stringify(o))) continue;
  let rec: any; const t0 = Date.now();
  try {
    const t = town({ ...o, upTo: 'S5' }); const g = t.out.model.data.get('s5.growth'); const s = g?.slice ?? t.slice;
    rec = { o, bugs: t.bugs };
    if (s) { const bank = s.bankLater; const l = s.lattice;
      Object.assign(rec, { bounded: s.bank !== null, later: bank !== null, between: bank?.between ?? null, bridge: s.report.river?.gates?.bridge, limit: s.site.land.riverLimitM, stagesHa: s.site.land.stagesHa });
      if (g) {
        const s5 = t.out.model.data.get('s5');
        rec.dig = sha([g.stages.map((x: any) => [x.k, x.count, x.crossings, x.picks.map((p: any) => [p.at, p.edge, p.outside]), x.roads.map((r: any) => [r.way.id, r.points]), x.unserved, x.gates, x.wall, x.boundary && [x.boundary.landCm2, x.boundary.set.outline, [...x.boundary.set.selected].join('')], x.trace?.traced.report]), [...g.field.T], [0, 1].map((v) => JSON.stringify(K.recomputeLevelDigest(g.kernel.plat(g.key), v))), g.ways.length]);
        rec.top = (s5?.capacity ?? []).map((c: any) => c.topUp); rec.streets = (s5?.growth ?? []).map((c: any) => c.streets?.length ?? c.ways?.length ?? null);
        const rings = bank ? bank.rivers.map((r: any) => r.ring) : l.costs.water.faces;
        { const pl = g.kernel.plat(g.key); const pt = (v: number): any => ({ x: pl.vertices.x[v], y: pl.vertices.y[v] });
          const gateAt = (st: any): any[] => st.gates.filter((q: any) => q.kind === 'main').flatMap((q: any) => { const r = g.kernel.resolve({ role: 'gate', entity: q.id }, g.key); return r.view === 'vertices' ? r.vertices.map(pt) : []; });
          const [a, b] = g.stages; const gates = g.stages.map(gateAt); const ws = g.stages.map((x: any) => x.wall).filter(Boolean);
          let foot = 0; let total = 0; for (const st of g.stages) for (const r of st.roads) for (const p of along([...r.points], 200).slice(0, -Math.max(1, Math.ceil(Math.hypot(r.points[0].x - r.points.at(-1).x, r.points[0].y - r.points.at(-1).y) / 200)))) { total += 2; if (ws.some((w: any) => toRing(p, w) < 1500) && gates.flat().every((q: any) => Math.hypot(q.x - p.x, q.y - p.y) > 6000)) foot += 2; }
          rec.foot = foot; rec.roadM = total;
          if (b?.walled && b.wall) { rec.walls = 2; rec.pieces = piecesBetween(a.wall, b.wall, gates[0], gates[1]).map((p) => [Math.round(p.wideHa * 10) / 10, p.into, p.out]);
            const d1 = along(b.wall, 200).map((p: any) => toRing(p, a.wall)); rec.nearOff = d1.filter((x: number) => x > 50 && x < 15000).length * 2; rec.least = Math.round(Math.min(...d1.filter((x: number) => x > 50)));
            const held = l.points.reduce((n: number, p: any, i: number) => n + (l.interior[i] === 1 && l.water[i] === 0 && inside(b.wall, p) ? 1 : 0), 0) * l.cellAreaCm2; const asked = (s.site.land.stagesHa[0] + s.site.land.stagesHa[1]) * 1e8; rec.ratio = Math.round(1000 * held / asked) / 1000;
            if (b.shared) rec.shared = { st: b.shared.stretches.map((x: any) => [Math.round(x.lengthCm / 100), ...x.wedgesCdeg.map((q: number) => Math.round(q / 100))]), why: b.shared.why, waists: b.shared.waists.map((x: any) => Math.round(x.lengthCm / 100)), added: Math.round(b.shared.land.addedCm2 / 1e6) / 100 };
            rec.loose = b.trace.strips.loose.map((x: any) => Math.round(x.lengthCm / 10) / 10); } }
        rec.stages = g.stages.map((x: any) => { const b = x.boundary; const r: any = { k: x.k, walled: x.walled, n: x.count.n, c: x.crossings.length, picks: x.picks.length, short: x.short, roads: x.roads.length, unserved: x.unserved.map((u: any) => u.why), folded: x.foldedInto, mains: x.gates.filter((q: any) => q.kind === 'main').length, water: x.gates.filter((q: any) => q.kind === 'water').length, long: x.longBridges };
          if (b) { let far = 0; let land = 0; b.set.selected.forEach((v: number, i: number) => { if (v === 1 && l.water[i] === 0 && l.interior[i] === 1) { land += 1; if (bank && bank.own[i] === 0) far += 1; } }); const cell = l.cellAreaCm2; Object.assign(r, { rings: b.set.rings, off: Math.round(land - b.askedCm2 / cell), capped: b.capped, farHa: Math.round(far * cell / 1e6) / 100, added: Math.round(b.addedCm2 / 1e6) / 100 }); }
          if (x.wall && rings.length > 0 && bank) { const w = along(x.wall, 200); r.wallNear = Math.round(Math.min(...w.map((p: any) => Math.min(...rings.map((q: any) => (inside(q, p) ? -1 : 1) * toRing(p, q)))))); const e = along(b.set.outline, 200); r.edgeNear = Math.round(Math.min(...e.map((p: any) => Math.min(...rings.map((q: any) => (inside(q, p) ? -1 : 1) * toRing(p, q)))))); if (x.k > 1 && g.stages[0].wall) { r.apart = Math.round(Math.min(...w.map((p: any) => toRing(p, g.stages[0].wall)))); const byR = w.filter((p: any) => Math.min(...rings.map((q: any) => toRing(p, q))) < 6000); r.apartRiver = byR.length ? Math.round(Math.min(...byR.map((p: any) => toRing(p, g.stages[0].wall)))) : null; r.byRiver = byR.length * 2; } }
          if (x.trace && x.k > 1) r.course = x.trace.traced.report.course && [x.trace.traced.report.course.laid, x.trace.traced.report.course.why, x.trace.traced.report.course.furtherCrossings];
          if (bank) { const onFront = x.roads.filter((q: any) => q.nodes.some((v: number) => bank.own[v] === 0)).length; r.roadsOver = onFront; }
          return r; });
      }
    }
  } catch (e) { rec = { o, threw: String((e as Error).stack).slice(0, 800) }; }
  rec.ms = Date.now() - t0;
  appendFileSync(out, `${JSON.stringify(rec)}\n`);
}
