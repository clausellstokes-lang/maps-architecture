// LINE 4 (c), (e): one derivation of M0-e-06's harness into one record (Q217). Copy to plat/bench/src/ex-line4.ts of the tree measured, run
// `node_modules/.bin/tsx --conditions=plat-source bench/src/ex-line4.ts <store> <fixture> <config> <seed>`; a record on disk is never run again.
import { existsSync, renameSync, writeFileSync } from 'node:fs';
import { faceWalk, handleOf, idOf, isFaceLive, roleIdOf, rowElement, rowsOfKey } from '@plat/kernel';
import { deriveSpike, fixtureNamed, runRecord } from './site/index.js';
const [, , store, fx, cfg, sd] = process.argv; const f = `${store}/${fx}-${cfg}-${sd}.json`;
if (!existsSync(f)) {
  const d = deriveSpike(fixtureNamed(fx)!, Number(sd), cfg as never); const record: any = runRecord(d); const raw = d.model.data.get('s6') as any; const S = raw?.s6 ?? raw;
  let extra: any = null;
  if (S?.grow) {
    const p: any = (d.model.kernel as any).plat({ layer: 'ground', part: 0 }); const V = p.vertices, O = p.halfEdges.origin;
    const vertex = (role: string, e: string, o = 0) => { const h = handleOf(p, e as never); if (h < 0) return null; const r = rowsOfKey(p, roleIdOf(role), h, o); if (r.length === 0) return null; const v = rowElement(p, r[0]); return [V.x[v], V.y[v]]; };
    const alive = S.grow.grown.filter((x: any) => x.mergedInto < 0);
    // a finished ward's distance from its gate or deck end: the nearest point of its faces' boundaries
    const near = (own: string, q: number[]): number => { let b = Infinity; for (let i = 0; i < p.slots.face[1].top; i += 1) { if (!isFaceLive(p, 1, i as never) || p.faces[1].owner[i] < 0 || idOf(p, p.faces[1].owner[i]) !== own) continue;
      for (const r of faceWalk(p, 1, i as never)) for (const h of r) { const a = [V.x[O[h]], V.y[O[h]]], c = [V.x[O[h ^ 1]], V.y[O[h ^ 1]]]; const dx = c[0] - a[0], dy = c[1] - a[1], l = dx * dx + dy * dy; const t = l === 0 ? 0 : Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l)); b = Math.min(b, Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy)); } } return b / 100; };
    const wards = S.districts.flatMap((x: any) => { const g = alive.find((y: any) => y.seed.feature !== undefined && y.seed.feature === x.namingFeature); if (g === undefined || !['gate', 'bridgehead'].includes(g.seed.kind)) return []; const [e, k] = String(x.namingFeature).split('/end:'); const q = g.seed.kind === 'gate' ? vertex('gate', e) : vertex('deck_end', e, Number(k)); return [[x.namingFeature, +(g.areaCm2 / 1e8).toFixed(4), q === null ? null : +near(x.id, q).toFixed(2)]]; });
    extra = { report: S.report, areas: alive.map((x: any) => [x.seed.kind, +(x.areaCm2 / 1e8).toFixed(4)]), wards, kinds: S.districts.map((x: any) => x.kind), cityQuarters: S.quarters.filter((q: any) => q.cityCut).length };
  }
  writeFileSync(`${f}.tmp`, JSON.stringify({ fixture: fx, config: cfg, seed: Number(sd), record, extra, stageMs: Object.fromEntries(d.capture.stageMs) })); renameSync(`${f}.tmp`, f);
  console.log(fx, cfg, sd, 'districts', S?.report?.districts ?? null, 'nd', S?.report?.nd ?? null);
}
