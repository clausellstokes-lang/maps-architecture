B='/home/user/maps-architecture/plat/packages/kernel/src/arr/bandUnion.ts'
s=open(B).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
sub("""//    piece's vertices beside it within attractCm dropped, the piece inserted onto it (`insertPinned`).
// An end on F's boundary""","""//    piece's vertices beside it within attractCm dropped, the piece inserted onto it (`insertPinned`). A tip left across
//    F's boundary that no other outline reaches is pinned first too, once every outline is in (round S23);
//  - SLID (round S23): a pinned-first contact nothing within attractCm holds — F's boundary there within minEdge of other
//    geometry, a street 10 cm wide — is moved along the kerb's own run on F's boundary to the first place that holds a
//    vertex (`slidContact`), what is cut off within attractCm of the line from the contact to the next vertex kept; a
//    piece within attractCm of F's boundary is folded instead, as before.
// An end on F's boundary""")
sub("""// changes). The post-condition (N-45 (a)): an open piece whose end is still a dangling tip, or a pinned-first contact
// that cannot be placed within attractCm, refuses""","""// changes); so is a tip that is a vertex of F's own route: a dead-end way's own end, the piece laid on that way's edge
// (`routeVertex`, round S23). The post-condition (N-45 (a)): an open piece whose end is still a dangling tip, or a
// pinned-first contact that can be neither placed within attractCm nor slid, refuses""")
open(B,'w').write(s)

K='/home/user/maps-architecture/plat/packages/kernel/src/arr/kerb.ts'
s=open(K).read()
def cut(start,end):
    global s
    assert s.count(start)==1,(s.count(start),start)
    i=s.index(start); j=s.index(end,i)
    s=s[:i]+s[j:]
sub("""// Beside it stand THE EXACT READ (`exactRead`: X with the spine map and the splits, as a read that refuses typed) and THE
// READ LADDER (`ladderRead`: rung 1 the exact read laid by bandUnion.ts's engine on a view of the open transaction, read
// back and undone, `layOne`; rung 2 the construction's read), built and measured by round S22 and SERVING NOTHING UNTIL ROUND
// 2B-B: `kerb` answers with the ladder only in a debug build, on an arena `setServedMode` switched.
// A test may observe the served reads through `setReadShadow`, called as each read starts and once its served outcome is
// fixed (`readKerb`, right after the census is set): the observer computes what it likes beside the read on the read's own
// face record, writes nothing and serves nothing. No module of the kernel installs one, so in a production build the hook
// stays null and every read is served exactly as without it.
""","""// Beside it stands THE EXACT READ (`exactRead`: X with the spine map and the splits, as a read that refuses typed), built and
// measured by round S22 and SERVING NOTHING YET: `kerb` answers with it (the construction's read where it refuses) only in a
// debug build, on an arena `setServedMode` switched. The lay of one face and its view, the read ladder and the read observer
// of rounds S20 and S22 had no reader but their own tests and left with round S23.
""")
sub("import { DEBUG_BUILD } from '../invariants/debug.js';","import { DEBUG_BUILD } from '../invariants/debug.js';")
sub("import { layOne } from './bandUnion.js';\n","")
cut("""/**
 * A debug observer beside each served read (round S20; the module comment)""","""/**
 * One read of F on fresh dry-runs of the open transaction""")
sub("""  const sh = readShadow;
  if (sh !== null) sh.start();
""","")
sub("""  if (sh !== null) sh.done(p, face, f, vertexContacts, read, read.staged !== undefined, sp, CENSUS.get(p) as LastRead);
""","")
sub("""    const switched = switchedRead(tx, face, widths);
    if (switched !== null) return switched;
  }
""","""    const x = switchedOn(openTx(tx).plat) === null ? null : exactRead(tx, face, widths);
    if (x !== null && x.ok) return ok(x.value.kerb, x.value.warnings);
  }
""")
sub("""// ---- the exact read, the read ladder and the debug switch (round S22) ---------------------------------------------------
//
// NOTHING SERVED CALLS WHAT THIS SECTION HOLDS (the module comment): `exactRead` is the first rung's read — X(F) with the
// spine map and the splits the engine lays —, `ladderRead` the two rungs of a face's read, `setServedMode` the debug
// build's one-arena switch that serves the ladder there. A production build drops all of it.
""","""// ---- the exact read and the debug switch (rounds S22, S23) ---------------------------------------------------------------
//
// NOTHING SERVED CALLS WHAT THIS SECTION HOLDS (the module comment): `exactRead` is the first rung's read — X(F) with the
// spine map and the splits the engine lays —, `setServedMode` the debug build's one-arena switch that serves it there. A
// production build drops all of it.
""")
sub("""/** A test's plants on the ladders (`setServedMode`, `ladderRead`): none is ever given outside a test. */""","""/** A test's plants on the commit ladder (`setServedMode`, bandUnion.ts `ladderCore`): none is ever given outside a test. */""")
sub("""  /** The work limit of the lay of a face (none: the batch's declared limit). */
  readonly layLimit?: (face: FaceId) => number | undefined;
  /** Refuse the lay of a face, once laid. */
  readonly layRefuses?: (face: FaceId) => boolean;
""","")
cut("""/**
 * THE READ LADDER (round S22; unserved)""","""/** One ladder outcome:""")
sub("""/** One ladder outcome: the rung that served (0: both refused) and why the first rung refused (null: it served). */""","""/** One operation's outcome: the rung that served (0: both refused) and why the first rung refused (null: it served). */""")
sub("""/**
 * The ladders' diagnostic of one arena, kept beside it, never on it (as `kerbCensus`; a debug build's alone): the reads and
 * operations by the rung that served them (index 0: refused on both rungs), the operations the batch's work limit left with
 * one rung, the engine's operations and its runs (`mostRuns`: the most runs one operation took), the exact reads and lays
 * made, and the last read's and operation's records. Opened by `openLadderLog`; null until then.
 */""","""/**
 * The commit ladder's diagnostic of one arena, kept beside it, never on it (as `kerbCensus`; a debug build's alone): the
 * operations by the rung that served them (index 0: refused on both rungs), those the batch's work limit left with one
 * rung, the engine's operations and its runs (`mostRuns`: the most runs one operation took), the exact reads made, and the
 * last operation's record. Opened by `openLadderLog`; null until then.
 */""")
sub("""  readonly reads: [number, number, number] = [0, 0, 0];
  readonly ops""","""  readonly ops""")
sub("""  lays = 0;
  lastRead: (RungRecord & { readonly face: FaceId }) | null = null;
""","")
sub("count(what: 'exactReads' | 'lays' | 'doomed')","count(what: 'exactReads' | 'doomed')")
sub("""  read(r: RungRecord & { readonly face: FaceId }): void {
    this.reads[r.rung] += 1;
    this.lastRead = r;
  }

""","")
sub(""" * THE DEBUG SWITCH (round S22): serve the ladder on ONE arena — `kerb` the read ladder, the band engine the commit ladder —
 * or, with null,""",""" * THE DEBUG SWITCH (round S22): serve the ladder on ONE arena — `kerb` the exact read (the construction's where it
 * refuses), the band engine the commit ladder — or, with null,""")
sub("""/** The plants of the arena's ladder where the switch serves it, else null; the read observer told of the transaction. */
export function switchedOn(t: OpenTx, widths: SpineWidths): LadderPlant | null {
  if (readShadow?.on !== undefined) readShadow.on(t, widths);
  return SERVED.get(t.plat) ?? null;
}

/** `kerb`'s guard in a debug build: the read ladder where the switch serves it on this arena, else null. */
function switchedRead(o: Overlay, face: FaceId, widths: SpineWidths): KernelResult<Ring[]> | null {
  const plant = switchedOn(openTx(o), widths);
  return plant === null ? null : ladderRead(o, face, widths, plant);
}
""","""/** The plants of the arena's ladder where the switch serves it, else null. */
export function switchedOn(p: Plat): LadderPlant | null {
  return SERVED.get(p) ?? null;
}
""")
sub(""" * where the face has no interval (never for a face of positive area). bandUnion's read-back (the dry-run's labels
 * take the deepest candidate, `labelPoint`).""",""" * where the face has no interval (never for a face of positive area). The dry-run's labels take the deepest candidate
 * (`labelPoint`); bandUnion.ts's read-back classes every face by area (rounds S14, S23) and reads no point.""")
# LINE 7: one predicate
sub("""export function straightRun(line: Spine['lines'][number]): Spine['lines'][number] {
  const n = line.points.length;
  if (n < 3) return line;
  const straight = (a: number, i: number, b: number): boolean => {
    const P = line.points[a];
    const Q = line.points[i];
    const R = line.points[b];
    const dx = R.x - P.x;
    const dy = R.y - P.y;
    const l2 = dx * dx + dy * dy;
    if (!(l2 > 0)) return false;
    const o = orient2d(P.x, P.y, R.x, R.y, Q.x, Q.y);
    if (o * o > HOT_PIXEL_CM * HOT_PIXEL_CM * l2) return false;
    const t = div((Q.x - P.x) * dx + (Q.y - P.y) * dy, l2);
    if (t === null || !(t > 0 && t < 1)) return false;
    return Math.abs(line.hw[a] + t * (line.hw[b] - line.hw[a]) - line.hw[i]) <= HOT_PIXEL_CM;
  };
""","""export function straightRun(line: Spine['lines'][number]): Spine['lines'][number] {
  const n = line.points.length;
  if (n < 3) return line;
  const straight = (a: number, i: number, b: number): boolean => {
    const t = straightAt(line.points[a], line.points[i], line.points[b]);
    return t !== null && Math.abs(line.hw[a] + t * (line.hw[b] - line.hw[a]) - line.hw[i]) <= HOT_PIXEL_CM;
  };
""")
sub("""/**
 * A run with its STRAIGHT-THROUGH vertices dropped (round S16, the faithful read)""","""/**
 * THE LINE TEST (one home, round S23: `straightRun` and the exact kerb's ring rule read it): where the lattice point Q
 * stands on the line P – R within the hot pixel and strictly between P and R, its place along it (0 < t < 1); else null.
 * Strictly between on the integers themselves, never on the rounded quotient. (exactPlain.ts keeps a copy of its own: its
 * rule forbids the import.)
 */
export function straightAt(P: LatticePoint, Q: LatticePoint, R: LatticePoint): number | null {
  const dx = R.x - P.x;
  const dy = R.y - P.y;
  const l2 = dx * dx + dy * dy;
  if (!(l2 > 0)) return null;
  const o = orient2d(P.x, P.y, R.x, R.y, Q.x, Q.y);
  if (o * o > HOT_PIXEL_CM * HOT_PIXEL_CM * l2) return null;
  const along = (Q.x - P.x) * dx + (Q.y - P.y) * dy;
  return along > 0 && along < l2 ? div(along, l2) : null;
}

/**
 * A run with its STRAIGHT-THROUGH vertices dropped (round S16, the faithful read)""")
cut("""/**
 * Is the vertex i of the ring straight-through on the line from vertex a to vertex b (straightRun's line test, kerb.ts:""","""/**
 * THE RING RULE (the module comment, step (5))""")
sub("if (!exactStraightOn(ring, a, (a + s) % n, b)) return false;","if (straightAt(ring[a], ring[(a + s) % n], ring[b]) === null) return false;")
open(K,'w').write(s)
