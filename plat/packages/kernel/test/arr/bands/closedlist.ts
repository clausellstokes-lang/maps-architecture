// THE CLOSED LIST OF CAUSES (M0-a-09 hardening round S22, line 6 (B); rulings 'The ladder measured' 2 (b), review-3 T-6,
// review-4 U-8): why a planned block — the lone lay of its L1 face — is not the block its district committed, both on the first
// rung. Each class is a predicate read from the arena after the commit; a block no predicate holds for is UNCLASSED, and fails:
//   (i)   another face of the same commit has a laid L2 vertex within attractCm of the difference;
//   (ii)  a neighbour district's L2 kerb stands within attractCm of the difference on a shared seam;
//   (iii) WITH ITS WITNESS: a vertex of the committed ring that the lone lay's rings have not, within attractCm of the
//         difference, stands ON content the lone lay did not meet, and that content is named — another face's laid piece, a
//         seam kerb, or a contact this operation pinned (`bandClosings`). Without such a vertex the class does not hold;
//   (iv)  the lone lay a hot pixel from the district's commit: one sliver under 1 cm thick.
// Every class that holds is listed. It loads without vitest (the harness runner is a tsx process).
import { faceWalk, isFaceLive, roleIdOf, rowsOn, type FaceId, type Plat } from '../../../src/arena/index.js';
import type { Closing } from '../../../src/arr/bandUnion.js';
import type { Ring } from '../../../src/arr/winding.js';
import { withinSegment } from '../../../src/insert/stretch.js';
import { LATTICE } from '../../../src/num/index.js';
import type { LatticePoint } from '../../../src/types/index.js';
import { differencePieces, holdsNoDisc } from './thin.js';

/** An L2 edge laid by a commit (a `kerb` or `corridor_split` row of level 2), its ends and the L1 face it lies in. */
export interface LaidEdge {
  readonly a: LatticePoint;
  readonly b: LatticePoint;
  readonly face: FaceId;
}

/** Every laid L2 edge of the arena, once. */
export function laidEdges(p: Plat): LaidEdge[] {
  const roles = [roleIdOf('kerb'), roleIdOf('corridor_split')];
  const O = p.halfEdges.origin;
  const pt = (v: number): LatticePoint => ({ x: p.vertices.x[v], y: p.vertices.y[v] }) as LatticePoint;
  const seen = new Set<number>();
  const out: LaidEdge[] = [];
  for (let c = 0; c < p.slots.face[2].top; c += 1) {
    if (!isFaceLive(p, 2, c)) continue;
    for (const ring of faceWalk(p, 2, c)) {
      for (const h of ring) {
        if (seen.has(h >> 1)) continue;
        seen.add(h >> 1);
        if (rowsOn(p, 'edge', h).some((r) => p.roles.level[r] === 2 && roles.includes(p.roles.kind[r]))) out.push({ a: pt(O[h]), b: pt(O[h ^ 1]), face: p.faces[2].parent[c] });
      }
    }
  }
  return out;
}

/** One non-exact block: its L1 face, the lone lay's rings (the block's component with its holes), the committed face's. */
export interface Inexact {
  readonly face: FaceId;
  readonly planned: readonly Ring[];
  readonly committed: readonly Ring[];
}

/** What the predicates read beside the block. */
export interface CommitContent {
  readonly laid: readonly LaidEdge[];
  /** The L1 faces of the block's own commit (its district's). */
  readonly mine: ReadonlySet<FaceId>;
  /** The closings of the block's own commit. */
  readonly closings: readonly Closing[];
}

/** The classes that hold for a non-exact block, each with its evidence; [] where none does (the block FAILS). */
export function causesOf(q: Inexact, c: CommitContent): string[] {
  const A = LATTICE.attractCm;
  const pieces = differencePieces(q.planned, q.committed);
  const edges = pieces.flatMap((d) => d.piece.flatMap((r) => r.map((a, i) => [a, r[(i + 1) % r.length]] as const)));
  const nearDiff = (v: LatticePoint): boolean => edges.some(([a, b]) => withinSegment(v.x, v.y, a.x, a.y, b.x, b.y, A));
  const text = (v: LatticePoint): string => `(${String(v.x)}, ${String(v.y)})`;
  const others = c.laid.filter((e) => e.face !== q.face);
  const near = (which: readonly LaidEdge[]): { v: LatticePoint; face: FaceId } | null => {
    for (const e of which) for (const v of [e.a, e.b]) if (nearDiff(v)) return { v, face: e.face };
    return null;
  };
  const out: string[] = [];
  const own = near(others.filter((e) => c.mine.has(e.face)));
  if (own !== null) out.push(`(i) face ${String(own.face)} of the commit laid ${text(own.v)}`);
  const seam = near(others.filter((e) => !c.mine.has(e.face)));
  if (seam !== null) out.push(`(ii) a neighbour district's face ${String(seam.face)} laid ${text(seam.v)}`);
  // (iii) the witness: a committed vertex the plan has not, near the difference, on content the lone lay did not meet
  const planned = new Set(q.planned.flat().map(text));
  for (const v of q.committed.flat()) {
    if (planned.has(text(v)) || !nearDiff(v)) continue;
    const on = others.find((e) => withinSegment(v.x, v.y, e.a.x, e.a.y, e.b.x, e.b.y, 0));
    const pin = c.closings.find((k) => k.face === q.face && k.pin.x === v.x && k.pin.y === v.y);
    if (on === undefined && pin === undefined) continue;
    out.push(`(iii) the commit's vertex ${text(v)} stands on ${on !== undefined ? `${c.mine.has(on.face) ? 'face' : "a neighbour district's face"} ${String(on.face)}'s laid edge ${text(on.a)} – ${text(on.b)}` : `a contact this operation closed (${(pin as Closing).kind})`}`);
    break;
  }
  if (pieces.length === 1 && holdsNoDisc(pieces[0].piece, 1)) out.push('(iv) one sliver under 1 cm thick');
  return out;
}
