// the tributary families through S1. usage: node small-<tag>.mjs <out.jsonl> <part> <parts> <family: reg|A|one|id;id...>
import { checkCI, levelDigest } from '@plat/kernel';
import { runRivers } from '/home/user/maps-scratch/waves/e03s6/basetree/plat/packages/site/src/hydro/index.ts';
import { runS1, waterPolygons, insideRings, ringsDist2 } from '/home/user/maps-scratch/waves/e03s6/basetree/plat/packages/site/src/water/index.ts';
import { lineOf, nearestOnLine } from '/home/user/maps-scratch/waves/e03s6/basetree/plat/packages/site/src/water/geometry.ts';
import { rasterise } from '/home/user/maps-scratch/waves/e03s6/basetree/plat/packages/site/src/hydro/course.ts';
import { D8_DX, D8_DY } from '/home/user/maps-scratch/waves/e03s6/basetree/plat/packages/site/src/hydro/field.ts';
import { centreX, centreY } from '/home/user/maps-scratch/waves/e03s6/basetree/plat/packages/site/src/terrain/grid.ts';
import * as F from '/home/user/maps-scratch/waves/e03s6/basetree/plat/packages/site/test/hydro/fixtures.ts';
import { terrainFrom } from '/home/user/maps-scratch/waves/e03s6/basetree/plat/packages/site/test/hydro/support.ts';
import { ground, siteContext, frameOf, heldRefs } from '/home/user/maps-scratch/waves/e03s6/census/support-base.ts';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [out, pS, psS, fam] = process.argv.slice(2); const part = Number(pS), parts = Number(psS);
const sha = (x: unknown): string => createHash('sha256').update(JSON.stringify(x, (_k, v) => (ArrayBuffer.isView(v) ? Array.from(v as never) : v))).digest('hex').slice(0, 16);
const H: Record<string, (x: number, y: number) => number> = { valley: F.valley, valleyWithSink: F.valleyWithSink, valleyWithCrater: F.valleyWithCrater, valleyWithRidge: F.valleyWithRidge, valleyFallingEast: F.valleyFallingEast, eastward: F.eastward, valleyWithSide: F.valleyWithSide, gully: F.gully, basin: F.basin, valleyWithGully: F.valleyWithGully,
  dome: (x, y) => 50 - 0.03 * (Math.hypot(x, y) / 100), bowlR: (x, y) => 30 + 0.05 * (Math.hypot(x, y) / 100) };
const ids: string[] = [];
const ten = Object.keys(H).slice(0, 10), all = Object.keys(H);
if (fam === 'reg') { for (const n of [2, 3]) for (const h of all) for (let b = 0; b < 360; b += 40) for (const m of ['none', 'estuary']) for (const c of ['default', 'coarse']) for (const s of [1, 2, 3]) ids.push([h, c, b, `t${n}`, m, s].join(' ')); }
else if (fam === 'A') { for (const n of [1, 2]) for (const h of ten) for (let b = 0; b < 360; b += 45) for (const m of ['none', 'estuary']) for (const c of ['default', 'coarse']) for (const s of [1, 2, 3]) ids.push([h, c, b, `t${n}`, m, s].join(' ')); }
else ids.push(...fam.split(';'));
const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter((l) => l.endsWith('}')).map((l) => JSON.parse(l).id) : []);
const REACH = { x: 80_000, y: 80_000 }; const FR = frameOf(F.SMALL);
ids.forEach((id, i) => {
  if (i % parts !== part || done.has(id)) return;
  const [h, c, bS, tn, mouth, sS] = id.split(' '); const b = Number(bS), s = Number(sS);
  const rec: any = { id }; const t0 = performance.now();
  try {
    const terrain = terrainFrom(F.SMALL, H[h]); const ctx = siteContext(s);
    const at = (d: number) => ({ inflowBearingCdeg: ((b + d + 360) % 360) * 100 });
    const tr = tn === 't0' ? [] : tn === 't1' ? [at(90)] : tn === 't2' ? [at(90), at(-90)] : [at(90), at(-90), at(180)];
    const w = runRivers({ size: F.SMALL, site: { river: { inflowBearingCdeg: b * 100, tributaries: tr, ...(mouth === 'none' ? {} : { mouth: mouth as 'estuary' }) } } }, terrain, { bodies: [], bridges: [] }, ctx, c === 'coarse' ? { hydroCoarsen: true } : {});
    if (!w.ok) { rec.hydro = [w.code, w.detail]; throw null; }
    const bodies = w.value.water.bodies; rec.dW = sha([bodies, terrain.heightCm]);
    const { plat, kernel } = ground(FR);
    const r = runS1({ terrain, water: w.value.water, kernel, ...(mouth === 'none' ? {} : { mouth: mouth as 'estuary' }) }, ctx);
    if (!r.ok) rec.refused = [r.code, r.detail];
    else { const o = r.value; rec.dropped = o.report.dropped; rec.fallbacks = o.report.fallbacks; rec.retried = o.report.retried; rec.dL0 = levelDigest(plat, 0); rec.dOut = sha([o.water, o.land, o.sites, o.terrain.outfalls, o.report]);
      const hr = heldRefs(o.terrain.id, o); rec.hard = checkCI(plat, { refs: hr.refs, isLive: (q) => hr.live.has(q) }).filter((q) => q.class === 'hard' && !q.holds).map((q) => q.name);
      const p = waterPolygons(bodies, REACH, { mouth: mouth as 'none', slowOnly: o.report.retried }); if (p.ok) { rec.rings = Object.fromEntries(p.value.reaches.map((x) => [x.body.id, sha(x.parts.map((q) => q.rings))]));
        rec.gap = o.report.fallbacks.filter((f: any) => f.why.startsWith("mended on the kernel's rings")).map((f: any) => { const bd = bodies.find((q) => q.id === f.id)!; const c = bd.course!; const e = c[c.length - 1]; const own = p.value.reaches.filter((x) => x.body.id === f.id).flatMap((x) => x.parts.flatMap((q) => q.rings)); const rc = p.value.reaches.filter((x) => x.body.id === bd.flowTo).flatMap((x) => x.parts.flatMap((q) => q.rings)); const oth = p.value.reaches.filter((x) => x.body.id !== f.id).flatMap((x) => x.parts.flatMap((q) => q.rings)); let last = -1, len = 0; const arc = [0]; for (let k = 1; k < c.length; k += 1) arc.push(len += Math.hypot(c[k].x - c[k - 1].x, c[k].y - c[k - 1].y)); let dry = 0; let inOwnEnd = -1; let seq = '', run = 0; const push = (s: string) => { if (seq.endsWith(s)) run += 1; else { if (seq) seq += run; seq += (seq ? ' ' : '') + s; run = 1; } }; for (let q = 0; q <= len; q += 100) { let k = 1; while (k < c.length - 1 && arc[k] < q) k += 1; const t = (q - arc[k - 1]) / (arc[k] - arc[k - 1]); const z = { x: c[k - 1].x + t * (c[k].x - c[k - 1].x), y: c[k - 1].y + t * (c[k].y - c[k - 1].y) }; push(insideRings(own, z) ? 'own' : insideRings(oth, z) ? 'other' : Math.max(Math.abs(z.x), Math.abs(z.y)) >= 80000 ? 'edge' : 'dry'); if (insideRings(own, z)) { last = q; dry = 0; } else if (!insideRings(oth, z)) dry += 1; } seq += run; return { seq, id: f.id, flowTo: bd.flowTo ?? null, part: f.why.includes(' left out'), lenM: Math.round(len / 100), lastOwnM: Math.round(last / 100), dryAfterM: dry, endToOwnM: own.length ? Math.round(Math.sqrt(ringsDist2(own, e)) / 100) : null, ownTouchesReceiver: rc.length ? own.some((r2) => r2.some((v) => ringsDist2(rc, v) <= 4)) : null }; });
        // the outfalls of a body that lost a piece: where they stand, and how far the ones of the missing course were moved
        rec.outf = o.report.fallbacks.filter((f: any) => f.why.startsWith("mended on the kernel's rings") && (f.why.includes('left out') || f.why.includes('shards'))).map((f: any) => {
          const bd = bodies.find((q) => q.id === f.id)!; const c = bd.course!; const e = c[c.length - 1];
          const own = p.value.reaches.filter((x) => x.body.id === f.id).flatMap((x) => x.parts.flatMap((q) => q.rings));
          const outs = o.terrain.outfalls ?? []; const mine = outs.filter((q) => q.water === f.id);
          const off = Math.max(0, ...mine.map((q) => Math.sqrt(ringsDist2(own, q.at))));
          const L = lineOf(c); const last = Math.max(...own.flat().map((q) => nearestOnLine(L, q).arc));
          const g = o.terrain.hydro; const cells = rasterise(g, c, false).cells; const set = new Set(cells);
          const ctr = (k: number) => ({ x: centreX(g, k % g.cols), y: centreY(g, Math.floor(k / g.cols)) });
          const all = p.value.reaches.flatMap((x) => x.parts.flatMap((q) => q.rings));
          let feed = 0, far = 0; const n = g.cols * g.rows;
          for (let k = 0; k < n; k += 1) { if (set.has(k)) continue; const d = o.terrain.flowDir[k]; if (d > 7) continue; const ti = (k % g.cols) + D8_DX[d], tj = Math.floor(k / g.cols) + D8_DY[d]; if (ti < 0 || tj < 0 || ti >= g.cols || tj >= g.rows) continue; const t = tj * g.cols + ti; if (!set.has(t) || insideRings(all, ctr(k)) || insideRings(all, ctr(t))) continue; if (nearestOnLine(L, ctr(t)).arc <= last + 500) continue; feed += 1; far = Math.max(far, Math.sqrt(ringsDist2(own, ctr(k)))); }
          const endGap = Math.min(...outs.map((q) => Math.hypot(q.at.x - e.x, q.at.y - e.y)));
          return { id: f.id, mine: mine.length, offCm: Math.round(off), courseEndsAtEdge: Math.max(Math.abs(e.x), Math.abs(e.y)) >= 80000, endM: Math.round(Math.sqrt(ringsDist2(own, e)) / 100), nearestOutfallToEndM: Math.round(endGap / 100), beyondCells: feed, beyondMovedM: Math.round(far / 100) }; });
        // a left-out body: how much of its course lies in the others' water
        rec.left = o.report.dropped.map((d) => { const bd = bodies.find((q) => q.id === d.id); if (bd === undefined) return [d.id, d.reason]; const cs = bd.course!; let len = 0, inn = 0; const rs = p.value.reaches.filter((x) => x.body.id !== d.id).map((x) => x.parts.flatMap((q) => q.rings)); for (let k = 1; k < cs.length; k += 1) { const l = Math.hypot(cs[k].x - cs[k - 1].x, cs[k].y - cs[k - 1].y); const N = Math.max(1, Math.round(l / 100)); for (let q = 0; q < N; q += 1) { const z = { x: cs[k - 1].x + ((q + 0.5) / N) * (cs[k].x - cs[k - 1].x), y: cs[k - 1].y + ((q + 0.5) / N) * (cs[k].y - cs[k - 1].y) }; len += l / N; if (rs.some((r2) => insideRings(r2, z))) inn += l / N; } } const near = Math.min(...rs.map((r2) => ringsDist2(r2, cs[0]))); return [d.id, d.reason, cs.length, Math.round(len), +(inn / len).toFixed(3), Math.max(...Array.from(bd.widthProfile!)), rs.some((r2) => insideRings(r2, cs[0])) ? -Math.round(Math.sqrt(near)) : Math.round(Math.sqrt(near)), bd.flowTo ?? null]; }); } }
  } catch (e) { if (e !== null) rec.thrown = String((e as Error).stack).slice(0, 400); }
  rec.ms = Math.round(performance.now() - t0);
  appendFileSync(out, JSON.stringify(rec) + '\n');
});
