// the slice of a town whose S3 commit refuses: taken by calling S3's parts by hand (wrap commit)
import { writeFileSync } from 'node:fs';
const [plat, fam, seed, out] = process.argv.slice(2);
import { load } from './lib.mts';
const { L, K, river, relief60, small } = await load(plat);
const test = (b: any) => ({ ...b, size: { ...b.size, areaHa: 900 }, walledHa: 30 });
const BP: any = { rivert: test(river), relief60t: test(relief60), river, relief60, small };
const reg = L.createRegistry(); L.registerBase(reg); const product = reg.products.get('base');
let input: any = null; let refusal = ''; let ctxs: any = null;
product.stages.splice(0, product.stages.length, ...product.stages.map((x: any) => { const id = K.stageText(x.id); if (id === 'S1') return x; if (id === 'S3') return Object.freeze({ ...x, run: (i: any, c: any) => { input = i; ctxs = c; const q = x.run(i, c); if (!q.ok) refusal = q.detail; return q; } }); return Object.freeze({ ...x, run: () => K.ok({}) }); }));
const bp = BP[fam];
const r = L.run(reg, { ...bp, seed: +seed }, { kind: 'all' }, { arenas: () => [L.baseArena(bp)] });
const B: any = await import(`${plat}/packages/layout/src/pipeline/base.ts`);
let slice = r.model.data.get('s3.slice');
if (slice === undefined) {
  // the site again, as S3 makes it
  const plan = B.waterPlanOf(r.model.kernel, input.water);
  const site = B.baseSite(input.bp, input.terrain, plan.value, ctxs);
  slice = L.s3Slice(site);
}
const s = slice; const La = s.lattice; const T0 = s.threshold.t;
const plain = L.levelSet(s.field, T0);
const c = r.model.data.get('s3.commit');
writeFileSync(out, JSON.stringify({ refusal, outline: s.levelSet.outline, contour: s.levelSet.contour, plain: plain.outline, plaza: s.plaza.ring, water: s.site.water.faces, gates: s.gates.map((g: any) => g.at), routes: s.routes.map((q: any) => q.nodes.map((n: number) => La.points[n])), level: s.levelSet.rounded?.level, nodes: La.points.map((p: any, i: number) => [p.x, p.y, s.levelSet.selected[i], La.water[i], La.interior[i], +(s.levelSet.rounded?.share[i] ?? 0).toFixed(4)]).filter((n: any) => Math.abs(n[0]) < 60000 && Math.abs(n[1]) < 60000), wall: c?.traced?.line ?? c?.traced?.ring ?? null }));
console.log(refusal, s.gates.length);
