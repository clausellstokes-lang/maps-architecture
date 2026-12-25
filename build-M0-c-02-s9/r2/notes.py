F='/home/user/maps-architecture/plat/docs/build/checks/M0-c-02-notes.md'
s=open(F).read()
i=s.index('## Hardening round S9 (lane'); 
new='''## Hardening round S9 (lane `build/M0-c-02-fix-s9`, 2026-12-23) — the builder's rows

The session's hardening round S9 of the item (Q246, Q268, Q265; J855, J857, J858, J865, J868; J237 (2), J238, J264 /
N-58, J290, J263 Q1): one function that lays a wall, built in the dark. Choices row C-0566. The entry was reworded while
the round was being built; these rows are of its last text. Read whole: the managing seat's README of the round and, in its
folder, `line5/course.ts`, `fx.ts.txt`, `cmp.ts.txt`, `made.ts.txt` and `fixtures/` (J825). Scratch:
`/home/user/maps-scratch/waves/build-M0-c-02-s9/`.

82. **N-82 LINE 1 — the course of a wall: BUILT, PINNED, no caller.** `src/enceinte/course.ts` exports `layCourse` and
    `heightAt` (with their types); `enceinte/index.ts` is untouched; `water.ts` gains the word `export` before
    `chordInWater` and before `settleChord` and nothing else. **No map moves: no source file imports the new one, so no
    golden, root, digest or refusal can change** (refusals of the registered families before = after, by construction; the
    gates below are the check). On nine of the ten stored edges the line equals the prototype's to the byte; on relief-60
    156 it lies 1.2 cm from it at the most.
    * **Where the build departs from the entry's text or its prototype**, each stricter or a defect met on the way; none
      changes a line of the ten stored edges:
      (a) *The slide reads the whole chord against the band, not its two ends alone.* Across a river 300 m wide and more
      the shortest chord runs far inside a round edge. The prototype returns such a line unread; the entry's last word
      refuses it. With the whole chord read the slide stops where the band does, and the wall is laid.
      (b) *The last word reads the crossings too*, against the band and the core; over water it reads every other side.
      (c) *A core left outside the wall is `over the core`*, as one cut through is: where a core reached across the edge the
      line could pass it on the inner side. No stored edge has one.
      (d) *The frame binds a crossing's slid ends too*, where the crossing as found keeps it: a river that narrows towards
      the border drew them 37 m past the clearance.
      (e) *A ring of four corners*: the corner two on is the corner two back, and its curvature was entered twice. The
      solver then gave up after 60 steps with the wall 28 m inside a ring of 40 m radius; read once it ends in 12, 16 cm
      off the edge. (Rings of four corners are under some 70 m of radius; with two gates, mine and the prototype's lines
      differ there and neither is good: gates turn by up to 65 degrees, told. No walled town is so small.)
      (f) *Two gates at one place, alone on the ring*, left no stretch between them and gave 'few points'.
      (g) *A clockwise edge keeps its first point* when it is turned round: without an anchor the points are counted from it.
      (h) *One entry a gate or crossing in the list of reasons*: one left in place that also turns outward has its angle on
      the same entry, so that the length of the list, which chooses between the two layings, counts each once.
      (i) `heightAt` reads the grid's border cells too, and is finite off the grid and on a grid of one cell.
    * `frame` is `{ ring, clearanceCm }`. `counts.layings` names for each laying its pass, the crossings laid without
      their slide for a side over water, and its Newton steps.
83. **N-83 LINE 2 — what holds it: PINNED.** `test/enceinte/course.test.ts` (55 cases) and the ten stored edges
    (`test/enceinte/fixtures/edge-*.json`, 2.2 MB, copied unchanged). P1 to P15 as the entry lists them, and the cases of
    N-82 (a) to (i). Measured on P6, the farthest place in the eight draws: flat 1 3.4 cm, relief-3000 7 1.8, relief-3000 8
    2.0, relief-60 1 21.9, relief-60 5 21.1, relief-60 42 6.0, relief-60 156 11.5, `coarse` 197 16.2, `coarse` 242 27.1,
    river 9 12.0. The most Newton steps in a laying: 38, on relief-60 156. Layings: two, but four on relief-60 42 and three
    on `coarse` 197; the second pass of `coarse` 197 and 242 fails before a step (a street in a crossing) and the first stands.
    **Mutants: 51, all red**, each against `course.test.ts` alone (no other test reads the file), restored by copy, `cmp`-equal:

    | the entry's | red in | read |
    |---|---|---|
    | the border no law | P14 | a point 0.3 m from the border |
    | the gate's slide left out | P3 | turns outward by 35.2 degrees |
    | the crossing's slide left out | P4 | 34.6 m against 30.6 |
    | the gate kept as a corner | P3 | the gate has not slid |
    | the point between gate and crossing kept | P5 | a point between them |
    | no Newton step | P6: flat 1, relief-60 1 and 42 | 0.50 m, 4.4 m off its place, 0.99 m |
    | the turns counted three times | P6: river 9, relief-60 5 and 156, `coarse` 242 | 0.81, 3.75, 0.75, 2.07 m |
    | heights between four cells | P13 | the slope jumps by the whole change |
    | the gain without its cap | P2 | 5.2 m off |
    | the second laying without slide left out | P7: relief-60 42 | no course |
    | the turn's price left out | P2 | 2.6 m off |
    | the gates in the edge's order | P11 | no course |
    | the last reading left out | P12: the made case, `coarse` 197 | gate 0 untold |
    | a long side left | P6: relief-3000 7, river 9 | 84.3, 106.9 m |
    | the slide's steps not held lawful | P6: `coarse` 242 | 3.3 m off its place |
    | the dry straight not asked | P6: relief-60 156 | 21.5 m |
    | a side halved at the farthest vertex | P6: `coarse` 242 | 28.9 m |
    | the 50 cm of clearance left out | P7: relief-60 42; a made pond | no course; 10 cm |
    | the slide given up only at all at once | P7: `coarse` 197 | no course |
    | the points beside a gate at 70 m | P12: relief-60 42 | gate 3 told |
    | the missed gate centred on its old place | P12, P15: relief-3000 8 | gate 6 told, 83 m |
    | 80 m in place of 120 | P12, P15: relief-3000 8 | gate 6 told, 67 m |
    | the shore's corner not taken | P14: five edges | ends 1 to 29 cm from a corner |

    Where a figure differs from the entry's the mutant is this seat's writing of it; relief-60 1 stays green under the
    unlawful slide steps here (71 cm in the study), `coarse` 242 is red.
    Own, 28, all red: a slide's ends alone in the band; the band, a core cut, a core left outside, the water, the self-touch
    and the winding each unread on the finished line; the ring of four's pair read twice; no side halved; a crossing no
    pair clears untold; one unslid for a side over water told; a clockwise edge reversed whole; a point beside a gate inward as any
    other; one pass; a gate however far; a gate beyond the band; no push at a crossing; a gate however near water; no
    departure price; a side that misses its street unpriced; a street in a crossing let through; the slide stopped on its
    grid; the slid ends free of the frame; a crossing's place on the edge following its slid ends; a gate told twice; one
    start alone; the second laying kept however long its list; the places read on the edge as it came. Six were green at
    first and got a case of their own.
    Not pinned one by one: the prices of a side near the band's limit and of a turn above 55 degrees. They steer the
    search; the finished line's laws are read apart from them.
84. **N-84 the reasons (J290).** Each `why` has a hand case: `few points`, `a street in a crossing`, `turned inside out`,
    `touches itself`, `over water` (a river that ends 16 m outside the edge where the map ends: `crossWater` follows its shore
    round the end, beyond the border), `over the core`, `out of the band`. The study met neither the core nor the band; here
    the core needs a core that reaches across the edge (unlawful input), the band a river 600 m wide (LAWFUL).
    Classes: rings under some 50 m radius, a street in a river, a core across the edge and an edge that is not rounded (a
    neck 6 m wide) are inputs no stage of a walled town hands in; the caller's traced way back answers them (S10).
    **LAWFUL and refused, for the session with S10 (MAKE-IT-SUCCEED there, by the traced way back)**: (i) a river wider than
    the band can cross straight (600 m on a ring of 600 m radius); (ii) a river that ends beside the edge at the map's end, as
    above: `crossWater` reads it as a graze (`GRAZE_RATIO`) and follows the shore. (ii) is S8's file beside this round.
    Nothing calls the function yet.
85. **N-85 for S10, stated.** A `Course.crossings` entry that is not `clear` is no lawful water gate and is handed on as
    `crossWater`'s are: the caller refuses it. The line holds sides under 20 m beside gates and banks (the README's section
    8 has the design's sentence). `inBand` accepts a side up to half a centimetre over `bandLimit`, which is a centimetre
    inside the band; `bandBreaches` proves the limit itself, so a caller that reads it may name a side the course holds.
    Points at no offset stand wherever the edge does, inside the frame's clearance too: the edge is the caller's to keep.
86. **N-86 foreign, for the session: the content scan.** `corepack pnpm scan` ends with one unreviewed hit, not this
    round's: check `list` (list 154, a column) at `packages/layout/src/districts/s6.json:7` (M0-e-04). This round's own text
    gives none.
'''
open(F,'w').write(s[:i]+new)
# choices
F='/home/user/maps-architecture/plat/docs/build/choices.md'
L=open(F).read().split('\n')
k=[i for i,l in enumerate(L) if l.startswith('| C-0566 |')]; assert len(k)==1
row=L[k[0]]
def r(a,b):
    global row
    assert row.count(a)==1,(row.count(a),a)
    row=row.replace(a,b)
r("the band and five numbers (","the band, five numbers (")
r("inputs here, table cells with S10) it gives","inputs here, table cells with S10) and, if handed, the map's border with a clearance it gives")
r("Points at most 70 m apart along the edge and straight between them,","Points at most 70 m apart along the edge, 77 m from a gate, and straight between them,")
r("where its street cuts the straight side between its neighbours. Water","where its street cuts the straight side between its neighbours, at most 120 m from its old place. Water")
r("each end slid at most 40 m along its bank to the shortest.","each end slid at most 40 m along its bank to the shortest, every step lawful.")
a=row.index("(3) **Read more strictly"); b=row.index(" | One function in place of four steps")
row=row[:a]+"(3) **Read more strictly than the entry:** a slide holds where its WHOLE chord keeps the band, not its two ends alone, and the last word reads the crossings too against the band and the core (across a river of 300 m and more the shortest chord runs out of the band inside a round edge); a core left outside the wall is `over the core`; the border's clearance binds a crossing's slid ends too. (4) **Mended against the prototype:** the pair of corners two apart is read once in a ring of four; two gates at one place alone on a ring leave the whole ring to the points; a clockwise edge keeps its first point; the heights are finite off the grid. (5) The list of reasons holds one entry a gate or crossing, its angle on it where it turns outward; a crossing laid without its slide for a side over water is in `counts`, not in the list. (6) The three divisions below `ratio`'s floor (the capped gain, the two pivots) carry the vetted directive. (7) Every `why` has a hand case. Lawful and refused, left to S10 with the traced way back: a river 600 m wide on a ring of 600 m radius, a river that ends beside the edge at the map's end."+row[b:]
a=row.index("`packages/layout/test/enceinte/course.test.ts` (32 cases)")
row=row[:a]+"`packages/layout/test/enceinte/course.test.ts` (55 cases) with ten stored CITY edges: P1 – P15 of the entry — among them every point of the edge moved by up to a centimetre in eight draws and no place of the wall by more than 30 cm (60 on relief-60 `coarse` 242; 27.1 measured), at most 45 Newton steps a laying (38), every outward turn told — and (3) – (5) above. 51 mutants, all red (`checks/M0-c-02-notes.md` N-83). |"
L[k[0]]=row; open(F,'w').write('\n'.join(L))
F='/home/user/maps-architecture/plat/CLEAN-ROOM.md'
s=open(F).read(); a="`packages/layout/test/enceinte/course.test.ts` and five `fixtures/edge-*.json`"; assert s.count(a)==1
s=s.replace(a,"`packages/layout/test/enceinte/course.test.ts` and ten `fixtures/edge-*.json`"); open(F,'w').write(s)
