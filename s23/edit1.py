import re
B='/home/user/maps-architecture/plat/packages/kernel/src/arr/bandUnion.ts'
s=open(B).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
def cut(start,end):
    global s
    i=s.index(start); assert s.count(start)==1,start
    j=s.index(end,i)
    s=s[:i]+s[j:]
# --- LINE 3: the lay, its view
cut("/** The fields of an open transaction a lay's view shares with its batch. */","/** One run of the engine on the open transaction (see the module comment). */")
sub("""  /** Faces whose reading is handed in (round S22, the lay): the engine reads them no other way. */
  readonly reads?: ReadonlyMap<FaceId, Read>;
  /** The run leaves the arena's closings diagnostic (`bandClosings`) alone (round S22, the lay). */
  readonly quiet?: boolean;
""","")
sub("""  readonly readBy?: ReadSource;
  /** A test's plant (round S22): the run refused with this detail once it has written and read back. */
  readonly refuse?: string;
}""","""  readonly readBy?: ReadSource;
}""")
sub("""    if (spec.refuse !== undefined) return rollback(t, save, err('E_INVARIANT', spec.refuse));
""","")
sub("if ((typeof PLAT_DEBUG_BUILD === 'undefined' || PLAT_DEBUG_BUILD !== false) && spec.quiet !== true) ladderLog(p)?.ran();","if (typeof PLAT_DEBUG_BUILD === 'undefined' || PLAT_DEBUG_BUILD !== false) ladderLog(p)?.ran();")
sub("""/**
 * A face's reading on the open transaction, with the engine's widths and contacts: the one handed in, else the engine's
 * read source's (none given: the one function, kerb.ts `readKerb`). Every reading of the engine is made here.
 */""","""/**
 * A face's reading on the open transaction, with the engine's widths and contacts: the engine's read source's (none given:
 * the one function, kerb.ts `readKerb`). Every reading of the engine is made here.
 */""")
sub("""  const given = spec.reads?.get(f);
  return given !== undefined ? ok(given) : (spec.readBy?.read ?? readKerb)(t, f, spec.widths, cache, spec.vertexContacts);
""","""  return (spec.readBy?.read ?? readKerb)(t, f, spec.widths, cache, spec.vertexContacts);
""")
sub("  if (spec.quiet !== true) CLOSINGS.set(p, log);\n","  CLOSINGS.set(p, log);\n")
sub("const plant = switchedOn(t, spec.widths);","const plant = switchedOn(t.plat);")
sub("""  const refuse = plant.firstRungRefuses?.(faces) === true ? { refuse: 'planted: the first rung refuses' } : {};
  const first = engineRun(t, faces, { ...spec, readBy: { read: exactRead, again: false }, ...refuse });
  if (first.ok) {
""","""  // the plant is this function's own argument (notes row 269): the engine every build runs knows nothing of it
  const planted = plant.firstRungRefuses?.(faces) === true ? opSave(t) : null;
  let first = engineRun(t, faces, { ...spec, readBy: { read: exactRead, again: false } });
  if (planted !== null && first.ok) first = rollback(t, planted, err('E_INVARIANT', 'planted: the first rung refuses'));
  if (first.ok) {
""")
# --- module comment
i=s.index("// THE LAY AND THE COMMIT LADDER"); j=s.index("import { compareFaces",i)
s=s[:i]+"""// THE COMMIT LADDER (hardening round S22, round 2B-A of the kernel amendment z, item 986; round S23). IT SERVES NOTHING YET:
// `bandCore` runs the engine once on the construction's readings, on every arena no debug switch names. `ladderCore` is an
// operation in two rungs: the engine on the exact readings of kerb.ts (`exactRead`); where that refuses, undone, the same
// operation on the construction's. It is served on an arena `setServedMode` (kerb.ts) switched, in a debug build alone; a
// production bundle holds neither function.
"""+s[j:]
# --- LINE 1
sub("""// N-57 (2)'s bound broken on a committed result)""","""// N-57 (2)'s bound broken on a committed result)""",0) if False else None
sub("""/** The kerb's outline pieces off F's boundary: closed rings,""","""/** Is the point a vertex of the face's route rings (the lattice point itself, never one near it)? */
export function routeVertex(rings: readonly (readonly XY[])[], q: XY): boolean {
  return rings.some((r) => r.some((z) => z.x === q.x && z.y === q.y));
}

/** The kerb's outline pieces off F's boundary: closed rings,""")
sub(""" * `dropped` vertices of the piece beside it (within attractCm) left out; `folded` — a sliver piece no closing could
 * close,""",""" * `dropped` vertices of the piece beside it (within attractCm) left out; `slid` — a contact no vertex can stand at, moved
 * along the kerb's own run on F's boundary to the first place that holds one (`slidContact`), the piece ending there: the
 * `dropped` vertices and the pin lie within attractCm of the line from the contact to `next`, the piece's vertex after them
 * (a tip is cut by its width, however long it is); `folded` — a sliver piece no closing could close,""")
sub("""  | { readonly kind: 'folded';""","""  | { readonly kind: 'slid'; readonly face: FaceId; readonly piece: number; readonly end: 0 | 1; readonly contact: LatticePoint; readonly pin: LatticePoint; readonly dropped: readonly LatticePoint[]; readonly next: LatticePoint }
  | { readonly kind: 'folded';""")
sub("""/** The number of edges at a vertex (its outgoing half-edges). */""","""/**
 * A contact no vertex can stand at within attractCm (F's boundary runs within minEdge of other geometry there: a street some
 * centimetres wide), SLID along the kerb's own run on F's boundary, attractCm a step, to the first place that holds a
 * vertex (`pinContact`): the piece then ends there. `rest`: the piece's vertices from the one beside the contact on. Those no
 * farther from the contact than the new end (the first `from` of them) are dropped, never the last. Allowed only while
 *  - the stretch from the contact lies on the kerb's outline (`outline`), so kerb(F) follows F's boundary there: past the
 *    run's end the boundary bounds a band, and an end there would cut it off;
 *  - every dropped vertex and the new end lie within attractCm of the line from the contact to the next vertex kept: a tip is
 *    cut by its WIDTH, never by its length.
 * Null (nothing written) where the run holds no such place.
 */
export function slidContact(t: OpenTx, rings: readonly LatticePoint[][], outline: readonly Ring[], c: LatticePoint, rest: readonly LatticePoint[]): KernelResult<{ readonly at: LatticePoint; readonly from: number } | null> {
  const step = LATTICE.attractCm;
  for (const r of rings) {
    for (let i = 0; i < r.length; i += 1) {
      const a = r[i];
      const b = r[(i + 1) % r.length];
      if (nearestOn(c, a, b).d2 > ON_BOUNDARY_SQ) continue;
      for (const e of [a, b]) {
        const len = Math.sqrt(dist2(e.x, e.y, c.x, c.y));
        const on = (d: number): XY => ({ x: c.x + (div((e.x - c.x) * d, len) ?? 0), y: c.y + (div((e.y - c.y) * d, len) ?? 0) });
        let from = 0;
        for (let d = step; d < len; d += step) {
          if (!onBoundary(outline, on(d)) || !onBoundary(outline, on(d - step * 0.5))) break;
          while (from < rest.length - 1 && dist2(rest[from].x, rest[from].y, c.x, c.y) <= d * d) from += 1;
          const m = on(d);
          const q = { x: Math.round(m.x), y: Math.round(m.y) } as LatticePoint;
          const next = rest[from];
          if ([q, ...rest.slice(0, from)].some((z) => nearestOn(z, c, next).d2 > ATTRACT_SQ)) break;
          const v = pinContact(t, rings, q, PIN_SQ);
          if (!v.ok) return err(v.code, v.detail);
          if (v.value !== null) return ok({ at: pointOf(t.plat, v.value), from }, v.warnings);
        }
      }
    }
  }
  return ok(null);
}

/** The number of edges at a vertex (its outgoing half-edges). */""")
sub(""" * minEdge of other geometry: §3.6's placement (iii), C-0284.) Returns the points the piece now runs on and its two end
 * vertices (null where it collapsed to one point), or the contact that cannot be pinned within attractCm.
 */""",""" * minEdge of other geometry: §3.6's placement (iii), C-0284.) A contact nothing within attractCm holds is slid along the
 * kerb's own run on F's boundary (`slidContact`, round S23) — not of a sliver piece, which its caller folds (C-0218 (7)).
 * Returns the points the piece now runs on and its two end vertices (null where it collapsed to one point), or the contact
 * that cannot be pinned.
 */""")
sub("""  t: OpenTx, rings: readonly LatticePoint[][], face: FaceId, index: number, piece: Piece, rows: readonly RoleRow[], pinnedEnds: ReadonlySet<string>, log: Closing[],
""","""  t: OpenTx, rings: readonly LatticePoint[][], outline: readonly Ring[], face: FaceId, index: number, piece: Piece, rows: readonly RoleRow[], pinnedEnds: ReadonlySet<string>, log: Closing[],
""")
sub("""    if (at.value === null) return ok({ points: pts, ends: null, unpinned: contact[k] }, warnings);
""","""    if (at.value === null) {
      const rest = k === 0 ? pts : pts.slice().reverse();
      const slid = rest.length === 0 || pieceWidth(rings, q) <= LATTICE.attractCm ? ok(null) : slidContact(t, rings, outline, contact[k], rest);
      if (!slid.ok) return err(slid.code, slid.detail);
      if (slid.value === null) return ok({ points: pts, ends: null, unpinned: contact[k] }, warnings);
      warnings.push(...slid.warnings);
      const { at: end, from } = slid.value;
      log.push({ kind: 'slid', face, piece: index, end: k, contact: contact[k], pin: end, dropped: [...dropped[k], ...rest.slice(0, from)], next: rest[from] });
      if (k === 0) pts.splice(0, from, end);
      else pts.splice(pts.length - from, from, end);
      continue;
    }
""")
sub("const openEnds: { read: Read; piece: number; points: LatticePoint[]; v: VertexId }[] = [];","const openEnds: { read: Read; piece: number; end: 0 | 1; points: LatticePoint[]; v: VertexId }[] = [];")
sub("insertPinned(t, read.rings, read.face, i, piece, rows, pinned, log)","insertPinned(t, read.rings, read.kerb, read.face, i, piece, rows, pinned, log)")
sub("""      // the insertion left across F's boundary is judged once every face's outline is in (another face's piece may
      // reach it)
      for (const v of ends.value.ends) {
        if (degree(p, v) !== 1) continue;
        const q = pointOf(p, v);
        if (!insideRings(read.rings, q)) {
          openEnds.push({ read, piece: i, points: piece.points, v });
""","""      // the insertion left across F's boundary is judged once every face's outline is in (another face's piece may
      // reach it); a tip that IS a vertex of F's own route is closed: a dead-end way's own end, the piece laid on its
      // one edge (round S23)
      for (const k of [0, 1] as const) {
        const v = ends.value.ends[k];
        if (degree(p, v) !== 1) continue;
        const q = pointOf(p, v);
        if (routeVertex(read.rings, q)) continue;
        if (!insideRings(read.rings, q)) {
          openEnds.push({ read, piece: i, end: k, points: piece.points, v });
""")
sub("""  // the post-condition for the tips left across their face's boundary, now every face's outline is in
""","""  // the post-condition for the tips left across their face's boundary, now every face's outline is in: one no other
  // outline reached is pinned first on the op's next run (round S23), a sliver folded as before, and refused where the
  // pinned run leaves it open too
""")
sub("""retry: [foldKey(e.read.face, e.piece)], alongs }, warnings);
    return err(""","""retry: [foldKey(e.read.face, e.piece)], alongs }, warnings);
    const key = endKey(e.read.face, e.piece, e.end);
    if (!pinned.has(key)) return ok({ reads, retry: [key], alongs }, warnings);
    return err(""")
# --- LINE 2
i=s.index("/**\n * Is the face (a record of level n) inside the kerb?"); j=s.index("/** Is there a vertex at the lattice point with an incident edge",i)
s=s[:i]+"""/**
 * Is the face (a record of level n) inside the kerb? By area: more than half its area inside kerb(F) as read
 * (`shareInside`, exact) — the choice of faces whose union differs least from kerb(F) (§13.2's S8 ≡ S9). Hardening round
 * S14 (notes row 28): the commit's outline may stand up to N-43's bound off kerb(F) as read (attraction, §3.6's
 * placement), so a face may straddle the read's outline — read at one point, the middle of its widest cross-section, a
 * kerb triangle whose widest stretch lay in that sliver was classed band (a block 147 cm deep lost, seed 1012 draw 4066)
 * and a junction wedge a block (204 cm deep in the band, draw 8706). Round S23: an L1 face with nothing written inside it,
 * its own child at the batch's level, is judged the same way — at one point, a kerb sliver thinner than attractCm that the
 * commit folded could hold that very point, and a face that is all road came back as one built block (87 m², widened seed
 * 20261112 network 332). Null where the face has no area.
 */
function insideKerb(p: Plat, level: Level, c: FaceId, kerbRings: readonly Ring[]): boolean | null {
  const s = shareInside(p, level, c, kerbRings);
  return s === null ? null : s > 0.5;
}

"""+s[j:]
sub("""      // (nothing of it left inside F): F is judged as its children are, at a point strictly inside it (C-0218 (7))
""","""      // (nothing of it left inside F): F is judged as its children are, by its area inside the kerb (C-0218 (7), round S23)
""")
sub("insideKerb(p, 1, read.face, outline, false)","insideKerb(p, 1, read.face, outline)")
# --- imports
sub("import { compareFaces, faceWalk, facesOfOwner, handleOf, idOf, isFaceLive, isVertexLive, outgoing, pointOf, roleIdOf, rowsOn, type FaceId, type HalfEdgeId, type Plat, type RoleRow, type VertexId }","import { compareFaces, faceWalk, facesOfOwner, handleOf, isFaceLive, isVertexLive, outgoing, pointOf, roleIdOf, rowsOn, type FaceId, type Plat, type RoleRow, type VertexId }")
sub("import { DEBUG_BUILD } from '../invariants/debug.js';\n","")
sub("import { area2, dist2, err, LATTICE,","import { dist2, err, LATTICE,")
sub("import { chargeTx, check, emptyLog, noteRow, openTx, type OpenTx }","import { chargeTx, check, noteRow, type OpenTx }")
sub("import { bridgesOf, div, exactRead, interiorPoint, ladderLog, nearestOn, outlineCrosses, readKerb, RING_CROSSES, spineKey, switchedOn, unspiked, type","import { bridgesOf, div, exactRead, ladderLog, nearestOn, outlineCrosses, readKerb, RING_CROSSES, spineKey, switchedOn, type")
sub("import { canonicalRing, compareRings, simpleLoops, type Ring } from './winding.js';","import type { Ring } from './winding.js';")
open(B,'w').write(s)
