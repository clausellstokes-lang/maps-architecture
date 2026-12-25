// The closing check's own census of first walls (S1..S3): tsx --conditions=plat-source census.mts <plat dir> <out dir> <job,job,...>
import { existsSync, writeFileSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [, , PLAT, OUT, jobs] = process.argv;
const L: any = await import(`${PLAT}/packages/layout/src/index.ts`);
const K: any = await import(`${PLAT}/packages/kernel/src/index.ts`);
const S: any = await import(`${PLAT}/packages/site/src/index.ts`);
const T: any = await import(`${PLAT}/packages/tables/src/index.ts`);
const B: any = await import(`${PLAT}/packages/layout/src/pipeline/base.ts`);
const SI: any = await import(`${PLAT}/packages/layout/src/siting/index.ts`);
const river = L.RIVER_BLUEPRINT.site.river ?? null;
const BP: any = {
  flat: L.FLAT_BLUEPRINT, river: L.RIVER_BLUEPRINT,
  'relief-60': { ...L.RIVER_BLUEPRINT, site: { relief: 'rolling', river }, terrain: 'base' },
  'relief-3000': { ...L.RIVER_BLUEPRINT, site: { relief: 'hilly', primitives: [{ kind: 'hill', at: { x: 0, y: 0 }, radiusM: 1200, heightM: 3000 }], river }, terrain: 'base' },
};
BP['relief-60c'] = { ...BP['relief-60'], river: 'coarse' };
const small = (b: any) => ({ ...b, size: { ...b.size, areaHa: 900 }, walledHa: 30 });
BP.small = small(BP.river); BP['relief-60s'] = small(BP['relief-60']);
const sha = (x: unknown) => createHash('sha256').update(typeof x === 'string' ? x : JSON.stringify(x)).digest('hex').slice(0, 16);
const gap = (a: any, b: any) => Math.hypot(b.x - a.x, b.y - a.y);
const walk = (l: any[], i: number, arm: number, way: number) => { const n = l.length; let need = arm, j = i; for (let c = 0; c < 4 * n; c += 1) { const k = (j + way + n) % n, d = gap(l[j], l[k]); if (d >= need) return { x: l[j].x + (l[k].x - l[j].x) * need / d, y: l[j].y + (l[k].y - l[j].y) * need / d }; need -= d; j = k; } return l[i]; };
const turn = (l: any[], i: number, arm: number) => { const p = walk(l, i, arm, -1), q = walk(l, i, arm, 1), a = l[i]; const ux = a.x - p.x, uy = a.y - p.y, vx = q.x - a.x, vy = q.y - a.y; return Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy) * 180 / Math.PI; };
const offLine = (p: any, a: any, b: any) => { const l = gap(a, b); return l < 1e-9 ? gap(p, a) : Math.abs((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x)) / l; };
const toRing = (p: any, r: any[]) => { let best = Infinity; for (let i = 0; i < r.length; i += 1) { const a = r[i], b = r[(i + 1) % r.length]; const dx = b.x - a.x, dy = b.y - a.y, ll = dx * dx + dy * dy; const t = ll === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / ll)); best = Math.min(best, Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy)); } return best; };
for (const job of jobs.split(',')) {
  const f = `${OUT}/${job}.json`; if (existsSync(f)) continue;
  const at = job.lastIndexOf(':'); const kind = job.slice(0, at), seed = Number(job.slice(at + 1));
  const bp = BP[kind]; const reg = L.createRegistry(); L.registerBase(reg);
  if (kind === 'relief-60c') { const wl = T.loadWorkLimits(); reg.river.set('coarse', Object.freeze({ rivers(b: any, te: any, w: any, ctx: any, k: any) { return S.riverStrategy({ hydroCoarsen: true, hydroCellsLimit: B.hydroCellsLimit(te, ctx.tables, ctx.rung.rung, wl) }).rivers(b, te, w, ctx, k); } })); }
  const p = reg.products.get('base');
  p.stages.splice(0, p.stages.length, ...p.stages.map((s: any) => (['S1', 'S2', 'S3'].includes(K.stageText(s.id)) ? s : Object.freeze({ ...s, run: () => ({ ok: true, value: {}, warnings: [] }) }))));
  let rec: any = { job };
  try {
    const out = L.run(reg, { ...bp, seed }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
    rec.bugs = out.report.bugs; rec.refused = out.report.refused ?? out.report.refusals ?? null;
    const c = out.model.data.get('s3.commit');
    rec.committed = c !== undefined;
    if (c) {
      const t = c.traced, line: any[] = t.line;
      const edge: any[] = c.slice.levelSet.outline;
      const pts = c.slice.lattice.points;
      const cutsOf = (r: any[]): any[] => { const o: any[] = []; for (let i = 0; i + 1 < r.length; i += 1) for (let j = 0; j < edge.length; j += 1) { const a = r[i], b = r[i + 1], p = edge[j], q = edge[(j + 1) % edge.length]; const d = (b.x - a.x) * (q.y - p.y) - (b.y - a.y) * (q.x - p.x); if (d === 0) continue; const t = ((p.x - a.x) * (q.y - p.y) - (p.y - a.y) * (q.x - p.x)) / d, u = ((p.x - a.x) * (b.y - a.y) - (p.y - a.y) * (b.x - a.x)) / d; if (t >= 0 && t <= 1 && u >= 0 && u <= 1) o.push({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }); } return o; };
      const held = t.report.course?.held ?? [];
      const isGate = new Set(c.slice.gates.map((g: any) => `${g.at.x},${g.at.y}`));
      const gates = c.slice.gates.map((g: any, i: number) => {
        const route = c.slice.routes.find((q: any) => q.ordinal === g.ordinal);
        const cuts = route === undefined ? [] : cutsOf(route.nodes.map((n2: number) => pts[n2]));
        const old = cuts.length === 0 ? null : cuts.reduce((u: any, v: any) => (gap(v, g.at) < gap(u, g.at) ? v : u));
        const idx = line.findIndex((q: any) => q.x === g.at.x && q.y === g.at.y);
        let off: number | null = null, t5: number | null = null, t70: number | null = null;
        if (idx >= 0) {
          const n = line.length; let a = idx, b = idx;
          for (let c2 = 0; c2 < n; c2 += 1) { a = (a + n - 1) % n; if (!isGate.has(`${line[a].x},${line[a].y}`)) break; }
          for (let c2 = 0; c2 < n; c2 += 1) { b = (b + 1) % n; if (!isGate.has(`${line[b].x},${line[b].y}`)) break; }
          off = offLine(g.at, line[a], line[b]); t5 = turn(line, idx, 500); t70 = turn(line, idx, 7000);
        }
        const h = held.filter((q: any) => q.at === 'gate' && q.index === i);
        return { ordinal: g.ordinal, at: g.at, old, cuts: cuts.length, onLine: idx >= 0, off, t5, t70, dOld: old === null ? null : gap(g.at, old), dEdge: toRing(g.at, edge), held: h };
      });
      rec = { ...rec, course: t.report.course, dep: t.report.departureCm, n: line.length, line, gates, edgeSha: sha(edge), edgeN: edge.length, waterGates: c.waterGates.length, lineSha: sha(line), gatesSha: sha(c.slice.gates.map((g: any) => g.at)), arena: sha([K.levelDigest(out.model.kernel.plat({ layer: 'ground', part: 0 }), 0), K.levelDigest(out.model.kernel.plat({ layer: 'ground', part: 0 }), 1)]) };
    }
  } catch (e: any) { rec.threw = String(e?.stack ?? e).slice(0, 2000); }
  writeFileSync(`${f}.tmp`, JSON.stringify(rec)); renameSync(`${f}.tmp`, f);
  console.log(job, rec.threw ? 'THREW' : '', JSON.stringify(rec.bugs), rec.committed, rec.n, rec.course?.laid, rec.course?.why);
}
