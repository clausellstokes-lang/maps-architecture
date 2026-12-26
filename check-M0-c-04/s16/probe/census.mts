// census.mts <out.jsonl> <jobs.json>: the closing check's own census (check/M0-c-04-close-s16). S1 to S5 of the base registration,
// one record a town, appended as each finishes (resumable). ROOT names the plat directory read.
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { K, town } from './town.mts';
const ROOT = process.env.ROOT ?? '/home/user/maps-architecture/plat';
const { piecesBetween }: any = await import('/home/user/maps-scratch/waves/check-M0-c-04/s16/mirror/packages/layout/test/growth/s5ab/pieces.ts');
const [,, out, jobs] = process.argv;
const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter(Boolean).map((l) => JSON.stringify(JSON.parse(l).o)) : []);
const segD = (p: any, a: any, b: any): number => { const ex = b.x - a.x; const ey = b.y - a.y; const t = Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / (ex * ex + ey * ey || 1))); return Math.hypot(p.x - a.x - t * ex, p.y - a.y - t * ey); };
const toRing = (p: any, r: any[]): number => { let m = Infinity; for (let i = 0; i < r.length; i += 1) m = Math.min(m, segD(p, r[i], r[(i + 1) % r.length])); return m; };
const inside = (r: any[], p: any): boolean => { let w = false; r.forEach((a, i) => { const b = r[(i + 1) % r.length]; if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) w = !w; }); return w; };
/** Points each `step` cm along a line (open, or closed). */
const along = (r: any[], step: number, closed: boolean): any[] => r.slice(0, closed ? r.length : r.length - 1).flatMap((a, i) => { const b = r[(i + 1) % r.length]; const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step)); return Array.from({ length: n }, (_, k) => ({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n })); });
const sha = (x: any): string => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);
for (const o of JSON.parse(readFileSync(jobs, 'utf8'))) {
  if (done.has(JSON.stringify(o))) continue;
  let rec: any; const t0 = Date.now();
  try {
    (globalThis as any).__FELL = [];
    (globalThis as any).__T2 = [];
    const t = town({ ...o, upTo: 'S5' }); const g = t.out.model.data.get('s5.growth'); const s = g?.slice ?? t.slice;
    rec = { o, bugs: t.bugs, ...((globalThis as any).__T2.length > 0 ? { t2: (globalThis as any).__T2 } : {}), ...((globalThis as any).__FELL.length > 0 ? { fell: (globalThis as any).__FELL } : {}) };
    if (s) { const bank = s.bankLater; const l = s.lattice;
      Object.assign(rec, { bounded: s.bank !== null, later: bank !== null, between: bank?.between ?? null, limit: s.site.land.riverLimitM, stagesHa: s.site.land.stagesHa, regimes: s.site.land.regimes });
      if (g) {
        rec.dig = sha([g.stages.map((x: any) => [x.k, x.count, x.crossings, x.picks.map((p: any) => [p.at, p.edge, p.outside]), x.roads.map((r: any) => [r.way.id, r.points]), x.unserved, x.gates, x.wall, x.boundary && [x.boundary.landCm2, x.boundary.set.outline, [...x.boundary.set.selected].join('')], x.trace?.traced.report]), [...g.field.T], [0, 1].map((v) => JSON.stringify(K.recomputeLevelDigest(g.kernel.plat(g.key), v))), g.ways.length]);
        rec.routeNodes = g.report?.work?.['route.nodes'] ?? null;
        const pl = g.kernel.plat(g.key); const pt = (v: number): any => ({ x: pl.vertices.x[v], y: pl.vertices.y[v] });
        const gateAt = (st: any): any[] => st.gates.filter((q: any) => q.kind === 'main').flatMap((q: any) => { const r = g.kernel.resolve({ role: 'gate', entity: q.id }, g.key); return r.view === 'vertices' ? r.vertices.map(pt) : []; });
        const gates = g.stages.map(gateAt); const ws = g.stages.map((x: any) => x.wall).filter(Boolean); const allGates = gates.flat();
        // The brief's measure (LINE 4): metres of later main road within 15 m of a wall and more than 60 m from every gate; and the
        // same at 40 m (the foot less a snap), more than 80 m from every gate.
        let foot15 = 0; let foot40 = 0; let roadM = 0;
        for (const st of g.stages) for (const r of st.roads) for (const p of along([...r.points], 200, false)) { roadM += 2; const dw = Math.min(...ws.map((w: any) => toRing(p, w))); const dg = Math.min(Infinity, ...allGates.map((q: any) => Math.hypot(q.x - p.x, q.y - p.y))); if (dw < 1500 && dg > 6000) foot15 += 2; if (dw < 4000 && dg > 8000) foot40 += 2; }
        Object.assign(rec, { foot15, foot40, roadM });
        const [a, b] = g.stages;
        if (b?.walled && b.wall && a.wall) {
          const d1 = along(b.wall, 200, true).map((p: any) => toRing(p, a.wall));
          const held = l.points.reduce((n: number, p: any, i: number) => n + (l.interior[i] === 1 && l.water[i] === 0 && inside(b.wall, p) ? 1 : 0), 0) * l.cellAreaCm2; const asked = (s.site.land.stagesHa[0] + s.site.land.stagesHa[1]) * 1e8;
          const both = (() => { const rows = new Map<string, Set<string>>(); for (const e of ['enceinte:1', 'enceinte:2']) { const r = g.kernel.resolve({ role: 'wall', entity: e }, g.key); const set = new Set<string>(); if (r.view === 'edges') for (const h of r.runs.flat()) { const [p, q] = [pt(pl.halfEdges.origin[h]), pt(pl.halfEdges.origin[h ^ 1])]; set.add([`${p.x},${p.y}`, `${q.x},${q.y}`].sort().join(';')); } rows.set(e, set); } let cm = 0; for (const k of rows.get('enceinte:2') ?? []) if (rows.get('enceinte:1')?.has(k)) { const [p, q] = k.split(';').map((z) => z.split(',').map(Number)); cm += Math.hypot(p[0] - q[0], p[1] - q[1]); } return Math.round(cm / 100); })();
          const runs = ['enceinte:1', 'enceinte:2'].map((e) => { const r = g.kernel.resolve({ role: 'wall', entity: e }, g.key); return r.view === 'edges' ? r.runs.length : -1; });
          rec.walls2 = { ratio: Math.round(10000 * held / asked) / 10000, heldHa: Math.round(held / 1e6) / 100, askedHa: asked / 1e8, least: Math.round(Math.min(...d1.filter((x: number) => x > 50))), nearOffM: d1.filter((x: number) => x > 50 && x < 15000).length * 2, onM: d1.filter((x: number) => x <= 50).length * 2, bothM: both, runs,
            pieces: piecesBetween(a.wall, b.wall, gates[0], gates[1]).map((p: any) => [Math.round(p.wideHa * 10) / 10, p.into, p.out]), loose: b.trace.strips.loose.map((x: any) => Math.round(x.lengthCm / 10) / 10),
            gates2: gates[1].length, twins: allGates.filter((p: any, i: number) => allGates.slice(i + 1).some((q: any) => Math.hypot(p.x - q.x, p.y - q.y) <= 6000)).length };
        }
        rec.stages = g.stages.map((x: any) => { const bd = x.boundary; const pickOf = new Map(x.picks.map((p: any) => [p.ordinal, p]));
          const r: any = { k: x.k, walled: x.walled, folded: x.foldedInto, n: x.count.n, c: x.crossings.length, picks: x.picks.length, short: x.short, redraws: x.redraws,
            roads: x.roads.map((q: any) => ({ ord: q.pick.ordinal, at: [q.pick.at.x, q.pick.at.y], out: q.pick.outside === true, level: q.level })),
            unserved: x.unserved.map((u: any) => { const p: any = pickOf.get(u.pick); return { ord: u.pick, why: u.why, faults: u.faults, at: p ? [p.at.x, p.at.y] : null, brg: p?.bearingCdeg ?? null, out: p?.outside === true, alts: p?.alternatives?.length ?? null }; }),
            mains: x.gates.filter((q: any) => q.kind === 'main').length, water: x.gates.filter((q: any) => q.kind === 'water').length };
          if (bd) Object.assign(r, { askedHa: Math.round(bd.askedCm2 / 1e6) / 100, landHa: Math.round(bd.landCm2 / 1e6) / 100, capped: bd.capped });
          if (x.trace && x.k > 1) { const c = x.trace.traced.report.course; r.course = c && [c.laid, c.why, c.furtherCrossings]; }
          if (x.shared) r.shared = { st: x.shared.stretches.map((q: any) => [Math.round(q.lengthCm / 100), ...q.wedgesCdeg.map((w: number) => Math.round(w / 100))]), why: x.shared.why, waists: x.shared.waists.map((q: any) => Math.round(q.lengthCm / 100)), askedHa: Math.round(x.shared.land.askedCm2 / 1e6) / 100, addedHa: Math.round(x.shared.land.addedCm2 / 1e6) / 100, heldHa: Math.round(x.shared.land.heldCm2 / 1e6) / 100 };
          return r; });
      }
    }
  } catch (e) { rec = { o, threw: String((e as Error).stack).slice(0, 1200) }; }
  rec.ms = Date.now() - t0; rec.root = ROOT.split('/').slice(-2).join('/');
  appendFileSync(out, `${JSON.stringify(rec)}\n`);
}
