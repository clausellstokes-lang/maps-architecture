import { createHash } from 'node:crypto';
import { appendFileSync } from 'node:fs';
const PLAT = '/home/user/maps-architecture/plat';
const L = await import(`${PLAT}/packages/layout/src/index.ts`);
const F = await import(`${PLAT}/packages/layout/test/growth/s5ab/sitefix.ts`);
const sha = (x: unknown): string => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 12);
const bps: Record<string, any> = { flat: L.FLAT_BLUEPRINT, river: L.RIVER_BLUEPRINT, 'relief-60': F.RELIEF_60, coarse: F.RELIEF_60, 'relief-3000': F.RELIEF_3000, small: { ...L.RIVER_BLUEPRINT, size: { ...L.RIVER_BLUEPRINT.size, areaHa: 30 }, walledHa: 6 } };
for (const name of process.argv.slice(2)) {
  const [fam, sd] = name.split(':');
  const { growth: g } = F.deriveThroughS5({ ...bps[fam], rings: 'drawn' }, Number(sd), fam === 'coarse' ? 'coarse' : 'default');
  const last = g.stages.at(-1);
  const rec: any = { name, lastDigest: last.walled || last.boundary === null ? null : sha([last.boundary.set.outline, last.roads.map((r: any) => r.points)]), roads: last.walled ? [] : last.roads.map((r: any) => {
    const p = r.points.at(-1), at = r.pick.at;
    const b = ((Math.atan2(p.x - at.x, p.y - at.y) * 180) / Math.PI + 360) % 360;
    const d = Math.abs(b - r.pick.bearingCdeg / 100);
    return [r.way.id, r.forked, +Math.min(d, 360 - d).toFixed(1)];
  }) };
  appendFileSync('/home/user/maps-scratch/waves/s20-build/r2/bear.jsonl', `${JSON.stringify(rec)}\n`);
}
