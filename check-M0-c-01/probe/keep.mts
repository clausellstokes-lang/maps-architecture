// keep.mts : made towns whose plaza stands near the bank: the stage-1 outline, by digest and by its nearest point to the bank. ROOT names the plat dir.
import { createHash } from 'node:crypto';
const ROOT = process.env.ROOT as string; const R = `${ROOT}/packages/layout/`;
const L: any = await import(R + 'src/index.ts'); const Sup: any = await import(R + 'test/siting/support.ts'); const P = Sup.P; const H = 152_000;
for (const x of [5_000, 5_500, 6_000, 6_500, 7_000, 7_500, 8_000, 9_000, 10_000]) for (const seed of [1, 2, 3, 5, 7, 9]) {
  const site = L.flatFixture(seed, { frameAreaHa: 900, walledHa: 100, rings: { walls: 1, riverLimitM: 20, between: false }, water: { faces: [[P(x, -H), P(x + 6_000, -H), P(x + 6_000, H), P(x, H)]], decks: [{ id: 'bridge:0', a: P(x, 0), b: P(x + 6_000, 0) }] } });
  try {
    const s = L.s3Slice(site); const o = s.levelSet.outline;
    console.log(`x ${x} seed ${seed}: ${s.report.river?.rivers[0].role} outline ${createHash('sha256').update(JSON.stringify(o)).digest('hex').slice(0, 10)} nearest to the bank ${s.bank ? Math.round(x - Math.max(...o.map((p: any) => p.x))) : '-'} cm`);
  } catch (e) { console.log(`x ${x} seed ${seed}: THREW ${String(e).slice(0, 120)}`); }
}
