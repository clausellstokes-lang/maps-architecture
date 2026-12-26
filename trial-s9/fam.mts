// the tributary families through S1, with each tributary's water, step by step. usage: node fam-<tag>.mjs <out.jsonl> <part> <parts> <all|id;id...>
import { buffer, booleans, checkCI, levelDigest } from '@plat/kernel';
import { runRivers } from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/hydro/index.ts';
import { runS1, waterPolygons, insideRings } from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/water/index.ts';
import * as P from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/water/polygons.ts';
import * as O from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/water/offset.ts';
import { area2, ringsDist2, onRing } from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/water/geometry.ts';
import { arcLengths, pointAtArc } from '/home/user/maps-scratch/s9-wt/plat/packages/site/src/hydro/course.ts';
import * as F from '/home/user/maps-scratch/s9-wt/plat/packages/site/test/hydro/fixtures.ts';
import { terrainFrom } from '/home/user/maps-scratch/s9-wt/plat/packages/site/test/hydro/support.ts';
import { ground, siteContext, frameOf, heldRefs } from './support.ts';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const G = globalThis as any;
const [out, pS, psS, fam] = process.argv.slice(2); const part = Number(pS), parts = Number(psS);
const sha = (x: unknown): string => createHash('sha256').update(JSON.stringify(x, (_k, v) => (ArrayBuffer.isView(v) ? Array.from(v as never) : v))).digest('hex').slice(0, 16);
const H: Record<string, (x: number, y: number) => number> = { valley: F.valley, valleyWithSink: F.valleyWithSink, valleyWithCrater: F.valleyWithCrater, valleyWithRidge: F.valleyWithRidge, valleyFallingEast: F.valleyFallingEast, eastward: F.eastward, valleyWithSide: F.valleyWithSide, gully: F.gully, basin: F.basin, valleyWithGully: F.valleyWithGully,
  dome: (x, y) => 50 - 0.03 * (Math.hypot(x, y) / 100), bowlR: (x, y) => 30 + 0.05 * (Math.hypot(x, y) / 100) };
const ids: string[] = []; const all = Object.keys(H), ten = all.slice(0, 10);
if (fam === 'all') {
  for (const n of [2, 3]) for (const h of all) for (let b = 0; b < 360; b += 40) for (const m of ['none', 'estuary']) for (const c of ['default', 'coarse']) for (const s of [1, 2, 3]) ids.push(['reg', h, c, b, `t${n}`, m, s].join(' '));
  for (const n of [1, 2]) for (const h of ten) for (let b = 0; b < 360; b += 45) for (const m of ['none', 'estuary']) for (const c of ['default', 'coarse']) for (const s of [1, 2, 3]) ids.push(['A', h, c, b, `t${n}`, m, s].join(' '));
} else ids.push(...fam.split(';'));
const done = new Set(existsSync(out) ? readFileSync(out, 'utf8').split('\n').filter((l) => l.endsWith('}')).map((l) => JSON.parse(l).id) : []);
const REACH = { x: 80_000, y: 80_000 }; const FR = frameOf(F.SMALL);
const BOX = [[{ x: -80000, y: -80000 }, { x: 80000, y: -80000 }, { x: 80000, y: 80000 }, { x: -80000, y: 80000 }]] as any;
const ar = (rs: readonly any[]): number => Math.round(rs.reduce((s, r) => s + area2(r), 0) / 2000) / 10;
ids.forEach((id, i) => {
  if (i % parts !== part || done.has(id)) return;
  const [, h, c, bS, tn, mouth, sS] = id.split(' '); const b = Number(bS), s = Number(sS);
  const rec: any = { id }; const t0 = performance.now();
  try {
    const terrain = terrainFrom(F.SMALL, H[h]); const ctx = siteContext(s);
    const at = (d: number) => ({ inflowBearingCdeg: ((b + d + 360) % 360) * 100 });
    const tr = tn === 't1' ? [at(90)] : tn === 't2' ? [at(90), at(-90)] : [at(90), at(-90), at(180)];
    const w = runRivers({ size: F.SMALL, site: { river: { inflowBearingCdeg: b * 100, tributaries: tr, ...(mouth === 'none' ? {} : { mouth: mouth as 'estuary' }) } } }, terrain, { bodies: [], bridges: [] }, ctx, c === 'coarse' ? { hydroCoarsen: true } : {});
    if (!w.ok) { rec.hydro = [w.code, w.detail]; throw null; }
    const bodies = w.value.water.bodies; rec.dW = sha([bodies, terrain.heightCm]);
    const { plat, kernel } = ground(FR); G.__folds = 0;
    const r = runS1({ terrain, water: w.value.water, kernel, ...(mouth === 'none' ? {} : { mouth: mouth as 'estuary' }) }, ctx);
    rec.folds = G.__folds;
    if (!r.ok) rec.refused = [r.code, r.detail];
    else {
      const o = r.value; const rep = o.report; rec.dropped = rep.dropped; rec.fallbacks = rep.fallbacks; rec.retried = rep.retried; rec.dL0 = levelDigest(plat, 0); rec.dOut = sha([o.water, o.land, o.sites, o.terrain.outfalls, o.report]);
      rec.d = { bodies: sha(o.water.bodies), bridges: sha(o.water.bridges), land: sha(o.land), sites: sha(o.sites), outfalls: sha(o.terrain.outfalls), report: sha(o.report), terrain: sha([o.terrain.heightCm, o.terrain.flowDir, o.terrain.flowAccum]) };
      rec.outf = o.terrain.outfalls.map((q) => [q.water === null ? '-' : q.water.slice(6), q.at.x, q.at.y].join(',')).join(' ');
      const hr = heldRefs(o.terrain.id, o); rec.hard = checkCI(plat, { refs: hr.refs, isLive: (q) => hr.live.has(q) }).filter((q) => q.class === 'hard' && !q.holds).map((q) => q.name);
      // the attempt that stands: the bodies the stage kept in, on the rings it took
      const outBy = new Set(rep.dropped.filter((d) => !d.id.startsWith('water:estuary') && !rep.fallbacks.some((f) => f.id === d.id && f.why.includes(P.KERNEL_RING)) && d.reason === 'refused').map((d) => d.id));
      const standing = bodies.filter((q) => !outBy.has(q.id));
      const p = waterPolygons(standing, REACH, { mouth: mouth as 'none', slowOnly: rep.retried }); if (!p.ok) throw new Error(p.detail);
      const R = p.value.reaches; rec.rings = Object.fromEntries(R.map((x) => [x.body.id, sha(x.parts.map((q) => q.rings))]));
      rec.same = sha(R.map((x) => x.body.id)) === sha(o.water.bodies.map((x) => x.id));
      rec.t = R.filter((x) => x.body.kind === 'tributary').map((x) => {
        const k = R.indexOf(x); const orig = bodies.find((q) => q.id === x.body.id)!; const own = x.parts.flatMap((q) => q.rings); const cov = R.slice(0, k).flatMap((q) => q.parts.flatMap((z) => z.rings));
        const oi = standing.findIndex((q) => q.id === orig.id); const est = R.find((q) => q.body.kind === 'estuary');
        const earlier = [...standing.slice(0, oi).map((q) => R.find((z) => z.body.id === q.id)?.body ?? q), ...(est ? [est.body] : [])];
        const ch = P.chainOf(orig, REACH, earlier)!; const sm = P.simplifyChain(ch.pts, ch.half);
        const buf = buffer([sm.pts], sm.half, 'round', 'round') as any; const clip = booleans('intersection', buf.value, BOX, 'nonzero') as any; const df = booleans('difference', clip.value, cov, 'nonzero') as any;
        const t: any = { id: orig.id, made: df.ok ? ar(df.value) : df.code, kept: ar(own), mend: rep.fallbacks.filter((f) => f.id === orig.id).map((f) => f.why), w: Math.max(...Array.from(orig.widthProfile!)) };
        if (df.ok && t.mend.length > 0) {
          const fixed = (q: any) => onRing(REACH, q) || (cov.length > 0 && ringsDist2(cov, q) <= 4);
          const e = P.edgeRings(df.value, REACH); const cl = e.map((q) => O.cleanRing(q, fixed)).filter((q) => q !== null) as any[]; const we = cl.map((q) => P.weldRing(q, cov, REACH)); const fo = we.map((q) => P.dropFolds(q, REACH)); const jo = fo.map((q) => P.dropJogs(q, fixed));
          t.step = { edge: ar(e), clean: ar(cl), weld: ar(we), fold: ar(fo), jog: ar(jo) };
        }
        // what the course crosses after the body's own last water, by the metre
        const co = orig.course!; const arcs = arcLengths(co); const len = arcs[arcs.length - 1]; let seq: [string, number][] = [];
        for (let q = 0; q <= len; q += 100) { const z = pointAtArc(co, arcs, q); const kind = insideRings(own, z) ? 'own' : (() => { const y = R.find((v) => v !== x && insideRings(v.parts.flatMap((a) => a.rings), z)); return y ? y.body.id.slice(6) : 'land'; })(); if (seq.length > 0 && seq[seq.length - 1][0] === kind) seq[seq.length - 1][1] += 1; else seq.push([kind, 1]); }
        const lo = seq.map((q) => q[0]).lastIndexOf('own'); t.after = seq.slice(lo + 1).map((q) => q.join(' ')).join(', '); t.gaps = seq.slice(0, Math.max(lo, 0)).filter((q) => q[0] !== 'own').map((q) => q.join(' ')).join(', ');
        t.len = Math.round(len / 100); t.flowTo = orig.flowTo ?? null; const ec = co[co.length - 1]; t.edge = onRing(REACH, ec); t.endIn = insideRings(own, ec);
        const oe = orig.course![orig.course!.length - 1], xe = x.body.course![x.body.course!.length - 1]; t.cut = oe.x === xe.x && oe.y === xe.y ? null : { flowTo: x.body.flowTo ?? null, n: [orig.course!.length, x.body.course!.length], end: x.body.course![x.body.course!.length - 1], widths: x.body.widthProfile!.length, knots: [orig.controls?.length, x.body.controls?.length, x.body.nextControl], lenM: Math.round(arcLengths(x.body.course!)[x.body.course!.length - 1] / 100) };
        return t; });
    }
  } catch (e) { if (e !== null) rec.thrown = String((e as Error).stack).slice(0, 400); }
  rec.ms = Math.round(performance.now() - t0);
  appendFileSync(out, JSON.stringify(rec) + '\n');
});
