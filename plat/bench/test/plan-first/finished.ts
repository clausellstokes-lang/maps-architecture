// The finished road edge of a derived town, read from the arena at the stage's end with its necks closed as the plan closes them:
// what the edges and seeds a grouped run records are held to (M0-b-03, hardening rounds S11 and S12).
import { pointLocate, type FaceId, type LatticePoint } from '@plat/kernel';
import { spineWidthsOf, wayWidthCm, type GrowthState } from '@plat/layout';
import type { Way } from '@plat/model';
import { exactRegionOfFace } from '../../../packages/kernel/src/arr/kerb.js';
import { insidePart, partsOf, type Rings } from '../../../packages/layout/src/infill/plan/edge.js';
import { PARTS } from '../../../packages/layout/src/infill/plan/parts.js';
import { GROUND, type Derivation } from '../../src/fusion/runs.js';

/** The part of a town's finished road edge that holds a point, its outer ring first; empty where none does. */
export function finishedParts(d: Derivation): (q: LatticePoint) => Rings {
  const p = d.model.kernel.plat(GROUND);
  const ways = [...((d.model.data.get('s5.growth') as GrowthState).ways), ...((d.model.data.get('lanes') as readonly Way[]))];
  const widths = spineWidthsOf(new Map(ways.map((w) => [w.id, wayWidthCm(w)])));
  const read = new Map<FaceId, readonly Rings[]>();
  return (q) => {
    const at = pointLocate(p, GROUND, 1, q);
    if (at.on !== 'face') return [];
    let parts = read.get(at.face);
    if (parts === undefined) {
      const r = exactRegionOfFace(p, at.face, widths);
      parts = r.ok ? partsOf(PARTS.closeNecks(r.value.region).rings).map((x) => x.rings) : [];
      read.set(at.face, parts);
    }
    return parts.find((x) => insidePart(x, q)) ?? [];
  };
}
