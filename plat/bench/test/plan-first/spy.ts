// What S8's `PartitionResult` does not say of a lane, recorded as S8 asks for it (M0-b-03, hardening round S10): each cut
// as the ladder judged it — the committed chain holds where its points landed and the vertices later lanes put into it —
// with the face it was put to and what the kernel answered, and the spine each end was planned on. Both functions are
// passed through: S8 gets the kernel's and portals.ts's own answers. The four town tests install them (`vi.mock`), so this
// file loads nothing of the kernel by itself: the mock's factory would wait for the module it makes.
import type { FaceId, Id, KernelResult, LatticePoint, Overlay, Plat, VertexId } from '@plat/kernel';
import type * as kernel from '@plat/kernel';
import type * as portals from '../../../packages/layout/src/infill/portals.js';

/** A ring of points from its lowest-leftmost one (the smaller next where it stands there twice), as a text. */
export function ringText(ring: readonly LatticePoint[]): string {
  const n = ring.length;
  const from = (k: number, i: number): LatticePoint => ring[(k + i) % n];
  let k = 0;
  for (let i = 1; i < n; i += 1) {
    const d = from(i, 0).y - from(k, 0).y || from(i, 0).x - from(k, 0).x || from(i, 1).y - from(k, 1).y || from(i, 1).x - from(k, 1).x;
    if (d < 0) k = i;
  }
  return ring.map((_, i) => `${String(from(k, i).x)},${String(from(k, i).y)}`).join(' ');
}

/** A face's rings, the outer one first, then the holes by their texts. */
export function ringsText(rings: readonly (readonly LatticePoint[])[]): string {
  const [outer, ...holes] = rings.map(ringText);
  return [outer, ...holes.sort()].join(' / ');
}

/** A cut the ladder put to the kernel: `before` the face's rings, `after` those of what it answered with, left first. */
export interface CutSeen {
  readonly lane: Id;
  readonly points: readonly LatticePoint[];
  readonly before: string;
  /** 'ok', or the refusal's code. */
  readonly code: string;
  readonly after: readonly string[];
  /** The kernel's own slip (queue row Q283): it answered ok and drew no edge. */
  readonly slip: boolean;
}

/** An end of a lane whose portal's seam S8 looked for: its vertex, and the way the end was planned on. */
export interface EndSeen {
  readonly lane: Id;
  readonly at: LatticePoint;
  readonly spine: Id | null;
}

/** What the watched batch has asked so far, null while none runs (the stages before S8 cut faces too). */
export const seen: { now: { readonly cuts: CutSeen[]; readonly ends: EndSeen[] } | null } = { now: null };

/** The kernel with its two cutting operations watched. */
export function watchCuts<K extends Pick<typeof kernel, 'splitFace' | 'connectHole' | 'faceRings' | 'resolve'>>(real: K): K {
  const record = <T>(o: Overlay, f: FaceId, cut: readonly LatticePoint[], lane: Id | undefined, ask: () => KernelResult<T>, facesOf: (v: T) => readonly FaceId[]): KernelResult<T> => {
    if (seen.now === null || lane === undefined) return ask();
    const p = o.plat;
    const before = ringsText(real.faceRings(p, 1, f));
    const r = ask();
    const drawn = real.resolve(p, { role: 'way', entity: lane }, p.key);
    seen.now.cuts.push({
      lane,
      points: cut.map(({ x, y }) => ({ x, y })),
      before,
      code: r.ok ? 'ok' : r.code,
      after: r.ok ? facesOf(r.value).map((g) => ringsText(real.faceRings(p, 1, g))) : [],
      slip: r.ok && !(drawn.view === 'edges' && drawn.runs.length > 0),
    });
    return r;
  };
  return {
    ...real,
    splitFace: ((o: Overlay, f: FaceId, cut: readonly LatticePoint[], opts: kernel.CutOpts = {}) => record(o, f, cut, opts.rows?.[0]?.entity, () => real.splitFace(o, f, cut, opts), (v) => v)) as typeof kernel.splitFace,
    connectHole: ((o: Overlay, f: FaceId, cut: readonly LatticePoint[], opts: kernel.CutOpts = {}) => record(o, f, cut, opts.rows?.[0]?.entity, () => real.connectHole(o, f, cut, opts), (v) => [v])) as typeof kernel.connectHole,
  };
}

/** portals.ts with the reading that names a lane end's planned spine watched. */
export function watchEnds<P extends Pick<typeof portals, 'portalWaysAt'>>(real: P): P {
  return {
    ...real,
    portalWaysAt: (p: Plat, v: VertexId, laneId: Id, spineWay: Id | null) => {
      seen.now?.ends.push({ lane: laneId, at: { x: p.vertices.x[v], y: p.vertices.y[v] } as LatticePoint, spine: spineWay });
      return real.portalWaysAt(p, v, laneId, spineWay);
    },
  };
}
