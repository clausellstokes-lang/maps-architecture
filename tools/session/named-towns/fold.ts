// rounded.test.ts, the CITY town: where the rounding itself takes a bank, so that water between two banks of its result is spanned too.
import { levelSet } from '@@/packages/layout/src/index.ts';
import { isClosed, landShare, spannedWater } from '@@/packages/layout/src/siting/rounded.ts';
import { s3Own } from '@@/packages/layout/test/siting/own-slice.ts';
import { derived, RELIEF_60, solvedField } from '@@/packages/layout/test/siting/support.ts';
export const fold = (ring: any[]): number => {
  const s = [0]; ring.forEach((p, i) => s.push(s[i] + Math.hypot(ring[(i + 1) % ring.length].x - p.x, ring[(i + 1) % ring.length].y - p.y))); const length = s[ring.length];
  const pts: any[] = []; for (let t = 0, k = 0; t < length; t += 1_000) { while (s[k + 1] < t) k += 1; const f = (t - s[k]) / (s[k + 1] - s[k]); const [a, b] = [ring[k], ring[(k + 1) % ring.length]]; pts.push({ x: a.x + f * (b.x - a.x), y: a.y + f * (b.y - a.y) }); }
  let worst = Infinity; for (let i = 0; i < pts.length; i += 1) for (let j = i + 3; j < pts.length; j += 1) { const way = Math.min((j - i) * 1_000, length - (j - i) * 1_000); if (way >= 3_000) worst = Math.min(worst, Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y) - (way / 2 - 1_000)); }
  return worst;
};
let looked = 0, crossed = 0;
for (let seed = +process.argv[2]; seed <= +process.argv[3]; seed += 1) {
  looked += 1;
  const { bugs, slice } = derived(RELIEF_60, seed); if (slice === undefined) { console.log(seed, 'none', bugs.join()); continue; }
  if (slice.bank === null && slice.report.river?.rivers.some((r) => r.role === 'crossed' || r.role === 'near')) crossed += 1;
  const s = s3Own(slice); const f0 = solvedField(s); const field = { ...f0, T: s.levelSet.field.T, lattice: { ...f0.lattice, water: s.levelSet.field.lattice.water, room: s.levelSet.field.lattice.room } } as any; const L = field.lattice;
  const chosen = levelSet(field, s.threshold.t, { keepClear: [s.plaza.ring] }).selected;
  const [land, open, sp] = [landShare(field, chosen, 15_000), landShare(field, chosen, 15_000, true), spannedWater(field, chosen, 15_000)];
  const share = s.levelSet.rounded!.share; let diff = 0;
  for (let i = 0; i < share.length; i += 1) if (L.interior[i] === 1 && L.water[i] === 1 && !isClosed(L, i)) { const v = Math.max(0, sp[i] === 0 ? Math.min(land[i], open[i]) : land[i]); if (v !== share[i] && share[i] !== 1) diff += 1; }
  if (diff > 0) console.log(seed, 'bugs', bugs.join() || '-', 'nodes spanned by the rounding itself', diff, 'fold margin cm', Math.round(fold(s.levelSet.outline)), 'bound', s.bank !== null, s.report.river?.rivers.map((r) => `${r.role} ${r.widthM}`).join(), 'ha', s.site.land.stagesHa[0]);
}
console.log('looked', looked, 'crossed', crossed);
