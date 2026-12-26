D='/home/user/maps-architecture/plat/packages/kernel/test/arr/bands/'
p=D+'definition.ts'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
sub("""// for both are rounded: F's vertex, and the recorded route's own vertex where a later lane landed — Q295, a street lost at
// 0.71 cm that stood 0.66 cm from its line on one side and past the pixel on the other), and the chains
""","""// for both are rounded: F's vertex, and the recorded route's own vertex where a later lane landed — Q295: F's edge stood 0.60
// to 0.66 cm from the street's straight line, on the other side of it than the bent route, and the street was lost), and the chains
""")
open(p,'w').write(s)
obs=open(D+'observer.ts').read()
i=obs.index("/**\n * relation.ts's hausdorff distance (its samples at 0.25 cm"); j=obs.index("/** A percentile of sorted numbers",i)
hf=obs[i:j]
p=D+'population.ts'; s=open(p).read()
i=s.index("// THE B-FUZZ POPULATION UNDER THE LADDER"); j=s.index("import { expect } from 'vitest';")
s="""// THE B-FUZZ POPULATION UNDER THE LADDER (M0-a-09 hardening round S22, line 6 (A); lines 4 (i), (v); round S23, LINES 3, 4):
// bfuzz.test.ts's network property re-made on an arena `setServedMode` serves the ladder on, with every bar of its
// `checkNetwork`, and beside it
//   * per read whether the exact read served it (`kerb` answers with it, value for value, else with the construction's read),
//     and per operation the rung that served it (kerb.ts `ladderLog`) and why the first rung refused;
//   * THE SECOND RUNG IS THE CONSTRUCTION'S OPERATION (line 4 (i), U-2; `secondRungProblems`): on every operation rung 2 served
//     or refused, the operation is made again — the network built again, its arena copied (encode → decode, its bytes equal)
//     before the first rung —: the arena bit for bit before the second rung what it was before the first, and the result and
//     the encoded arena after it those of the same operation on the copy, unswitched;
//   * THE THIN MEASURE (rulings Q3, Q7): on every face corridorUnion committed, every piece of the two-way difference between
//     X(F) and its committed block (thin.ts); the MIXED faces (read and commit on different rungs) apart. Round S22 measured
//     the commit against the lone lay of the face, which made the commit's own mistakes; it is measured against X now;
//   * every refusal on both rungs classed by cause (`causeClass`; Q90's: a displaced run end, KEPT_DEEP).
// Test-side; every arena is written by `tx` alone.
"""+s[j:]
sub("import { bandClosings, bandUnion, layOne, type BandResult }","import { bandClosings, bandUnion, type BandResult }")
sub("import { causesOf, laidEdges, type CommitContent } from './closedlist.js';\nimport { hausdorffFast } from './observer.js';\n","")
sub("import { area2, AT_S9,","import { samples, segDist } from './relation.js';\nimport { area2, AT_S9,")
sub("""  /** Why a face served and committed on rung 1 is not exact, by the closed list. */
  readonly causes: readonly string[];
""","")
sub("""  /** First-rung faces inexact (both rungs 1): how many carry each cause (U-9; reported). */
  causes: Record<string, number> = {};
""","""  /** Unswitched: the reads the construction served and the exact read, made beside them, refused. */
  exactRefused = 0;
""")
sub("""/** THE THIN BAR'S PLANT""" if False else """/** The bound of S8 ≡ S9 (N-52 (1)): 2 · √2 · attractCm. */""",hf.rstrip()+"""

/** The bound of S8 ≡ S9 (N-52 (1)): 2 · √2 · attractCm. */""")
s=s.replace("(readonly XY[])[]","(readonly LatticePoint[])[]").replace("(readonly [XY, XY])[]","(readonly [LatticePoint, LatticePoint])[]")
sub("""export function ladderNetwork(build: () => Net, input: unknown, index: number, acc: Population, mode: 'ladder' | null = 'ladder'): void {
  const { p, faces, table } = build();
  const ws = widthsOf(table);
  if (mode === null) openLadderLog(p);
  else setServedMode(p, mode);
""","""export function ladderNetwork(build: () => Net, input: unknown, index: number, acc: Population, mode: 'ladder' | null = 'ladder', plant: LadderPlant = {}): void {
  const { p, faces, table } = build();
  const ws = widthsOf(table);
  if (mode === null) openLadderLog(p);
  else setServedMode(p, mode, plant);
""")
sub(""" * as 2, and a refusal's `first` is null.
 */""",""" * as 2, and a refusal's `first` is null; the exact read is made beside every read it serves. `plant`: a test's.
 */""")
i=s.index("      const last = mode === null ? { face: f, rung:"); j=s.index("      read.set(f, {",i)
s=s[:i]+"""      expect({ work: o.work.total, warnings: JSON.stringify(o.warnings), journal: JSON.stringify(o.journal) }, at).toEqual(before);
      const x = exactRead(o, f, ws);
      const rung = !k.ok ? 0 : mode !== null && x.ok ? 1 : 2;
      acc.reads[rung] += 1;
      if (x.ok) {
        if (mode !== null) expect(k, at).toEqual({ ok: true, value: x.value.kerb, warnings: x.value.warnings });
        expect(splitsBeyondReach(o.plat, x.value), at).toEqual([]);
      } else if (mode === null) acc.exactRefused += k.ok ? 1 : 0;
      else {
        acc.second.push({ index, op: 'kerb', face: f, why: `${x.code} ${x.detail}`, input });
        // the fallback is the construction's read, its refusal verbatim
        const c = readKerb(o, f, ws);
        expect(k, at).toEqual(c.ok ? { ok: true, value: c.value.kerb, warnings: c.value.warnings } : { ok: false, code: c.code, detail: c.detail });
      }
      if (!k.ok) {
        const rp = replayKerb(o, f, ws);
        acc.refused.push({ index, op: 'kerb', cls: classify(k, rp), cause: causeClass(k, rp), detail: `${k.code} ${k.detail}`, evidence: causeOf(rp), first: x.ok ? null : `${x.code} ${x.detail}`, input });
        continue;
      }
"""+s[j:]
sub("read.set(f, { rings: k.value, rung: last.rung as 1 | 2 });","read.set(f, { rings: k.value, rung: rung as 1 | 2 });")
sub("""  // THE THIN BAR, face by face
  let content: CommitContent | null = null;
""","""  // THE THIN MEASURE, face by face
""")
i=s.index("    // the closed list's causes (closedlist.ts)"); j=s.index("    const row: FaceCase",i)
s=s[:i]+s[j:]
sub("pieces, thick, causes, input };","pieces, thick, input };")
i=s.index("    if (cm > 0 && !mixed && commitRung === 1) {"); j=s.index("  if (firstBand(table).length === 0) return runsOf();\n  // bandUnion's closings",i)
s=s[:i].rstrip()+"\n  }\n"+s[j:]
sub("  setServedMode(p, 'ladder', {\n    ...plant,","  setServedMode(p, 'ladder', {\n    ...plant,")
open(p,'w').write(s)
import os; os.remove(D+'observer.ts')
# support.ts closingsBeyond
p=D+'support.ts'; s=open(p).read()
sub("""    } else {
      if (d(c.pin, c.contact) > LATTICE.attractCm) out.push(`${at}: pinned""","""    } else if (c.kind === 'slid') {
      // a slid end is read by its WIDTH (round S23): what it cuts off, and the pin, off the line from the contact to the vertex kept
      for (const q of [c.pin, ...c.dropped]) if (offLine(q, c.contact, c.next) > LATTICE.attractCm) out.push(`${at}: slid, (${String(q.x)}, ${String(q.y)}) ${offLine(q, c.contact, c.next).toFixed(2)} cm off the line to (${String(c.next.x)}, ${String(c.next.y)})`);
      if (!onKerb(c.face, c.pin)) out.push(`${at}: the slid end off kerb(F)`);
    } else {
      if (d(c.pin, c.contact) > LATTICE.attractCm) out.push(`${at}: pinned""")
sub("""  const onKerb = (face: number, q: LatticePoint): boolean =>
    (kerbOf(face) ?? []).some((r) => r.some((a, i) => {
      const b = r[(i + 1) % r.length];
      const l2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
      const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((q.x - a.x) * (b.x - a.x) + (q.y - a.y) * (b.y - a.y)) / l2));
      return Math.hypot(q.x - a.x - t * (b.x - a.x), q.y - a.y - t * (b.y - a.y)) <= 1;
    }));
""","""  const offLine = (q: LatticePoint, a: LatticePoint, b: LatticePoint): number => {
    const l2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
    const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((q.x - a.x) * (b.x - a.x) + (q.y - a.y) * (b.y - a.y)) / l2));
    return Math.hypot(q.x - a.x - t * (b.x - a.x), q.y - a.y - t * (b.y - a.y));
  };
  const onKerb = (face: number, q: LatticePoint): boolean => (kerbOf(face) ?? []).some((r) => r.some((a, i) => offLine(q, a, r[(i + 1) % r.length]) <= 1));
""")
open(p,'w').write(s)
p=D+'bfuzz.test.ts'; s=open(p).read()
s=s.replace("pinned: number; folded: number;","pinned: number; slid: number; folded: number;").replace("pinned: 0, folded: 0,","pinned: 0, slid: 0, folded: 0,")
open(p,'w').write(s)
