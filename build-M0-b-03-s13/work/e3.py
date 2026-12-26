exec(open('/home/user/maps-scratch/waves/build-M0-b-03-s13/work/e1.py').read().split("p=R+'packages")[0])
L='packages/layout/src/infill/'
sub(L+'planner.ts',[
('  /** Step 6 compares a leg and the arc\'s chord with this many times w_min (cut.arc.frontageFactor). */\n','  /** How many times w_min the corner rule asks of a leg and of the arc\'s chord (`arc.frontageFactor`; J857). */\n'),
('/** Step 6 on the legs A–K–B (§4.6): the fillet decision and the arc, with one cut.arc uniform on a way cut. */\n',
'''/**
 * Step 6 on the legs A–K–B (§4.6): the fillet decision and the arc, with one cut.arc uniform on a way cut. The width both compare
 * with is `arc.frontageFactor` times the minimum frontage, multiplied here and nowhere else: w_min itself stays what it is.
 */
'''),
])
sub(L+'deepInterior.ts',[
('import { bandOf, discreteCell, bandInterpolate, defaultBandCuts,','import { bandInterpolate, bandOf, defaultBandCuts, discreteCell,'),
('/** May a back lane too wide for its block fall to an alley in the quarter\'s own band (`laneFallsToAlley`; §4.5\'s law for a discrete cell)? */',
'''/**
 * May a back lane that is too wide for its block be tried as an alley in this quarter (plan/refused.ts; J859)? A yes or no is not
 * interpolated: it is the row's of the band the quarter lies in, so it changes at a cut of the band set.
 */'''),
('''  if (typeof v !== 'boolean') throw new RangeError('deep interior: laneFallsToAlley is not a yes or a no');''',
'''  if (typeof v !== 'boolean') throw new RangeError(`deep interior: laneFallsToAlley at ${String(prosperity)} is not a yes or no`);'''),
])
sub(L+'index.ts',[
('''// BentCutFabric with the S8 stage — the transaction, the ladder, width, continuation, recursion, the deep-interior
// rule and the seam portals (M0-b-03). Created''','''// S8 with its two fabrics (M0-b-03): PlannedFabric, which plans every district on a copy and writes it once, and behind it
// BentCutFabric, the ladder on the arena — the transaction, width, continuation, recursion, the deep-interior rule and the
// seam portals. Created'''),
])
sub(L+'plan/ladder.ts',[
('''nothing to the arena, to the width map or to the live list. In the dark: only tests call it.
''','''nothing to the arena, to the width map or to the live list. S8 calls it through fabric.ts, with every switch on.
'''),
('''// THE SWITCHES (`PlanHow`), each off for the comparison and on when the form is switched to:''','''// THE SWITCHES (`PlanHow`), each on in S8 (`AT_THE_SWITCH`) and off for the comparison:'''),
('''//   `ground`     a child is held to the class floor by its largest circle too (`LEAST_CIRCLE`; queue row Q291), and a block whose road edge
//                cannot be read is counted with the ground of its face, as residue, and named (Q286).
''','''//   `ground`     THE GROUND ITSELF IS READ. A child must pass the class floor by its largest circle as well as by its box (`LEAST_CIRCLE`;
//                queue row Q291). A block whose road edge cannot be read counts the ground of its face as built and as residue, with
//                the warning W_BLOCK_EDGE_UNREAD (Q286).
'''),
('''/** The way the form is switched to: every switch on. */''','''/** S8's way: every switch on. */'''),
(''' * What a district is planned from: S8's own context (its ways hold the classes step 10 reads, beside their widths), and
 * the band's flag for a back lane that may fall to an alley (refused.ts; false where none is handed in).
 */''',''' * What a district is planned from: S8's own context (its ways hold the classes step 10 reads, beside their widths), the
 * band's flag for a back lane that may fall to an alley (refused.ts; false where none is handed in), and a harness's ear.
 */'''),
('''    /** `settled`: the pieces read again as the net was complete, those whose edge had changed, and those whose seed lies in no part of the finished edge. */
''','''    /** `settled`: the pieces read again as the net was complete, those whose edge had changed, and those lost (`record`). */
'''),
('''/**
 * A child's largest circle is at least this share of the class floor, beside its box's short side: a box reads a bent sliver as wide
 * as its bend. Below 2 - √2 = 0.586, the least the circle of a triangle is of its box (half a square), so no triangle the box passes is refused for it.
 */
''','''/**
 * The least share of the class floor a child's largest circle spans (`ground`). A box is as wide as a bent sliver's bend; the circle is as
 * wide as the sliver. The share is below 2 − √2 = 0.586, the least a triangle's circle spans of the short side of its smallest box (half a
 * square on its legs), so no triangle that passes the box is refused for its circle.
 */
'''),
('''/** The two cuts the copy refuses and the arena makes (netLand.ts), by name in the report. */
const COPY_ONLY''','''/** The two cuts the copy refuses and the arena would make (the kernel's netLand.ts), by the name the report gives each. */
const COPY_ONLY'''),
('''    if (!slit && children.some((c) => { const own = ringPoints(town, parts, c); return !(shortSide(own[0]) >= this.floor.minWidthCm) || (this.how.ground && circleOf(own).thicknessCm < LEAST_CIRCLE * this.floor.minWidthCm); })) {
''','''    if (!slit && children.some((c) => this.tooThin(ringPoints(town, parts, c)))) {
'''),
('''  /** Forgets the names of the junctions a lane taken out again had made. */
''','''  /** Is a child under the class floor: by the short side of its smallest box, or (`ground`) by its largest circle? */
  private tooThin(rings: Rings): boolean {
    const { minWidthCm } = this.floor;
    return !(shortSide(rings[0]) >= minWidthCm) || (this.how.ground && circleOf(rings).thicknessCm < LEAST_CIRCLE * minWidthCm);
  }

  /** Forgets the names of the junctions a lane taken out again had made. */
'''),
('''    // A face whose road edge cannot be read has its whole ground for an area, and is named.
    const unread = view === null && this.how.ground;
''','''    // Without a road edge to read, the block's ground is its face's, and the block is named.
    const unread = view === null && this.how.ground;
'''),
('''            this.input.laid?.(this.lanes[this.lanes.length - 1].id, kf, plan, g);
''','''            this.input.laid?.(this.lanes[this.lanes.length - 1].id, kf, plan, g);
'''),
('''   * again, is read once more, and its edge and seed are those of the finished net. No cut is made, no draw taken.
''','''   * again, is read once more, and its edge and seed are those of the finished net. No cut is made, no draw taken. A piece the
   * finished net no longer shows keeps its record and is warned of (W_BLOCK_SEED_LOST).
'''),
('''/** Writes the edge read again into a piece's record: the part that holds its seed. `lost`: no part holds it, and the record stands as it was. */
''','''/**
 * Writes the edge read again into a piece's record: the part that holds its seed. The answer says whether the edge had changed;
 * 'lost' where no part of it holds the seed, and then the record stands as it was.
 */
'''),
])
sub(L+'plan/refused.ts',[
('''//   `fallingSpines`  the ruled form, dark until the switch. (1)''','''//   `fallingSpines`  the ruled form, S8's. (1)'''),
('''//   `todaysSpines`   one line''','''//   `todaysSpines`   the arena ladder's: one line'''),
('''THE BAND'S FLAG (`laneFallsToAlley`) is handed in: its cell and its reading are not here.''','''THE BAND'S FLAG (`laneFallsToAlley`) is handed in; deepInterior.ts reads it.'''),
])
sub(L+'plan/town.ts',[('alone. Nothing here writes to an arena. In the dark: only its tests call it.','alone. Nothing here writes to an arena.')])
sub(L+'plan/edge.ts',[('written again here over the plan\'s own pole, for that file stays as it is until the switch.','written again here over the plan\'s own pole, for the arena\'s ladder stays whole beside the plan (fabric.ts).')])
sub(L+'plan/write.ts',[
('''// one batch, by the kernel's `loadSubdivision` on the records they were proved by (prove.ts), and the records S8 hands on made
// of the plan. In the dark: only tests call it.
''','''// one batch, by the kernel's `loadSubdivision` on the records they were proved by (prove.ts), and the records S8 hands on made
// of the plan.
'''),
('''// WHAT IS HANDED ON (`handOn`) once the batch stands, as `partition` hands it on: the lanes' widths, the live list, the
// report sink's warnings.
''','''// WHAT IS HANDED ON (`handOn`) once the batch stands, as `partition` hands it on: the lanes' widths, the live list, the
// report sink's warnings. What the stage's end still finds of a district, a piece of land it cannot find again, goes to the
// sink then, once, and into the district's report with the rest (`result`).
//
// THE COMMIT RUNG'S LINES (groups.ts) stand at the end of a district's rungs, one for each refusal of a plan, in order: outcome
// 'cut' where a new plan followed, 'none' where the arena's ladder did. None is a lane.
'''),
('''/** A piece of land whose seed no part of the finished edge holds (ladder.ts `record`). */
const LOST = 'W_BLOCK_SEED_LOST';
''','''/** A piece of land read again and not found (ladder.ts `record`). */
const LOST = 'W_BLOCK_SEED_LOST';
'''),
('''/** The stage of a grouped run over the shared records; `write` the batch's writer, `extra` what S8's own context does not hold. */''',
'''/**
 * The stage of a grouped run over the shared records; `write` the batch's writer, `extra` what S8's own context does not hold
 * beside the band's flag for a refused back lane, which is read here.
 */'''),
])
t=open(R+L+'plan/write.ts').read()
i=t.index('      if (!r.ok) return r;\n      const commits'); j=t.index('    },\n  };\n}\n',i)
t=t[:i]+'''      if (!r.ok) return r;
      const { report } = r.value;
      const rungs = x.refusals.map(({ code, detail }, i): RungUse => ({ face: '', rung: 'commit', attempt: i + 1, outcome: i < x.commit ? 'cut' : 'none', why: `${code} ${detail}` }));
      let { warnings } = report;
      if (x.lost > 0) {
        warnings = { ...warnings, [LOST]: (warnings[LOST] ?? 0) + x.lost };
        warningSink(sc)?.(LOST, x.lost);
      }
      return ok({
        ...r.value,
        seams: shared.seams,
        ...(x.plan === null ? {} : { blockFaces: [...x.plan.blockFaces] }),
        report: { ...report, rungs: [...report.rungs, ...rungs], warnings },
        warningList: sortedKeys(warnings).map((code) => [code, warnings[code]] as const),
      });
'''+t[j:]
a='''  const sink = sc.report as { warning?: (code: string, count?: number) => void } | undefined;
  if (typeof sink?.warning === 'function') for (const [code, n] of result.warningList) sink.warning(code, n);
}
'''
assert t.count(a)==1
t=t.replace(a,'''  const tell = warningSink(sc);
  if (tell !== null) for (const [code, n] of result.warningList) tell(code, n);
}
''')
b='/** What a written district leaves in S8\'s shared context'
assert t.count(b)==1
t=t.replace(b,'''/** The warning counter of a context's report sink, or null for a context without one. */
function warningSink(sc: FabricStageContext): ((code: string, n: number) => void) | null {
  const sink = sc.report as { warning?: (code: string, count?: number) => void } | undefined;
  return typeof sink?.warning === 'function' ? (code, n) => sink.warning?.(code, n) : null;
}

'''+b)
open(R+L+'plan/write.ts','w').write(t)
