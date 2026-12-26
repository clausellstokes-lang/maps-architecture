// What the pins of S3's own rules read of a town that ran whole. The slice a run hands on is the one its wall was laid from: the
// wall's course has slid the gates along their roads (C-0650 (2), `withGatesAt`), so no gate need stand on the rounded edge any
// more. And where a river bounds the town the roads to the land gates were solved on a lattice of their own (C-0800 (4)).
import { createRng, STAGES, type ConcernId } from '@plat/kernel';
import { plazaTree, s3Slice, type GatePick, type Lattice, type S3Slice, type Site } from '../../src/index.js';
import { bankOf, landLattice, quayCm, walledView } from '../../src/siting/bank.js';
import type { XY } from '../../src/siting/geom.js';
import { unlaid } from './support.js';

/** The slice as S3 makes it on the site of `s`, its gates where the roads leave the rounded edge. */
export function s3Own(s: S3Slice): S3Slice {
  // A run's site hands out the streams of the stage that asks: S3's own, by the town's key.
  const stream = (concern: ConcernId, attempt = 0): ReturnType<Site['stream']> => createRng().stream(s.site.townKey, STAGES.S3, concern, { reroll: 0, attempt, epoch: 0, salt: 0 });
  return s3Slice({ ...s.site, stream });
}

/** The lattice the roads to the land gates were solved on, and those gates' picks: all of them where no river bounds the town, else all but the bridge's. */
export function landGates(s: S3Slice): { lattice: Lattice; picks: readonly GatePick[] } {
  const lattice = unlaid(s);
  const { bank } = bankOf(s.site, lattice, plazaTree(lattice).dist);
  if (bank === null) return { lattice, picks: s.picks };
  const bridge = (s.report.river?.gates?.bridge ?? 'none') !== 'none';
  return { lattice: landLattice(lattice, walledView(lattice, bank, quayCm(s.site, 1, bank.between))), picks: bridge ? s.picks.filter((p) => p.ordinal !== 0) : s.picks };
}

/** The outward turn (degrees) of a counter-clockwise ring every 5 m along it, as `sharpest` reads it, with the ends of its two arms of 25 m. */
export function cornersOf(ring: readonly XY[]): { before: XY; at: XY; after: XY; turn: number }[] {
  const s = [0];
  ring.forEach((p, i) => s.push(s[i] + Math.hypot(ring[(i + 1) % ring.length].x - p.x, ring[(i + 1) % ring.length].y - p.y)));
  const length = s[ring.length];
  const point = (t: number): XY => {
    const u = ((t % length) + length) % length;
    let k = s.findIndex((v) => v > u) - 1;
    if (k < 0) k = ring.length - 1;
    const f = (u - s[k]) / (s[k + 1] - s[k]);
    const [a, b] = [ring[k], ring[(k + 1) % ring.length]];
    return { x: a.x + f * (b.x - a.x), y: a.y + f * (b.y - a.y) };
  };
  const out: { before: XY; at: XY; after: XY; turn: number }[] = [];
  for (let t = 0; t < length; t += 500) {
    const [before, at, after] = [point(t - 2500), point(t), point(t + 2500)];
    const turn = ((Math.atan2(after.y - at.y, after.x - at.x) - Math.atan2(at.y - before.y, at.x - before.x)) * 180) / Math.PI;
    out.push({ before, at, after, turn: ((turn + 540) % 360) - 180 });
  }
  return out;
}
