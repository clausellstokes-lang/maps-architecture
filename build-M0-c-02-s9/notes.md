
## Hardening round S9 (lane `build/M0-c-02-fix-s9`, 2026-12-23) — the builder's rows

The session's hardening round S9 of the item (Q246, Q268, Q265; J855, J857, J858, J865, J868; J237 (2), J238, J264 /
N-58, J290, J263 Q1): one function that lays a wall, built in the dark. Choices row C-0566. Read whole: the managing
seat's README of the round and, in its folder, `line5/course.ts`, `fx.ts.txt`, `cmp.ts.txt`, `made.ts.txt` and
`fixtures/` (J825). Scratch: `/home/user/maps-scratch/waves/build-M0-c-02-s9/`.

82. **N-82 LINE 1 — the course of a wall: BUILT, PINNED, no caller.** `src/enceinte/course.ts` exports `layCourse` and
    `heightAt` (with their types); `enceinte/index.ts` is untouched; `water.ts` gains the word `export` before
    `chordInWater` and before `settleChord` and nothing else. **No map moves: no source file imports the new one, so no
    golden, root, digest or refusal can change** (refusals of the registered families before = after, by construction; the
    gates below are the check). On the five stored edges the line equals the prototype's to the byte, with the same Newton
    steps (24 at the most) and the same two gates told on relief-60 42; on the 48 hand cases of `made.ts.txt` both read, it
    is the same line in 46, 7 cm off in a ring of 60 m radius and different in the ring of four below.
    * **Where the build departs from the entry's text or its prototype**, each a defect met on the way:
      (a) *The slide reads the whole chord against the band, not its two ends alone.* Across a wide river the shortest
      chord runs far inside a round edge. Of 56 hand rivers 300 to 440 m wide the slid chord left the band in 22 (the
      prototype returned such a line, unread; the last word would refuse it). With the whole chord read all 56 are laid,
      11 of them only because the ends slide: unslid, their chord leaves the band.
      (b) *The last word reads the crossings too*, against the band and the core; over water it reads every other side.
      (c) *A ring of four corners*: the corner two on is the corner two back, and its curvature was entered twice. The
      solver then gave up after 60 steps with the wall 28 m inside a ring of 40 m radius; read once it ends in 12, 16 cm
      off the edge.
      (d) *Two gates at one place, alone on the ring*, left no stretch between them and gave 'few points'.
      (e) *A clockwise edge keeps its first point* when it is turned round: without an anchor the points are counted from it.
      (f) *A crossing left unslid is told in both cases*, where no pair of ends holds and where the slid course lay over
      water; a gate left in place that turns outward has both reasons.
      (g) `heightAt` reads the grid's border cells too, and is finite off the grid and on a grid of one cell.
83. **N-83 LINE 2 — what holds it: PINNED.** `test/enceinte/course.test.ts` (32 cases) and the five stored edges
    (`test/enceinte/fixtures/edge-*.json`, 622 kB, copied unchanged). P1 to P13 as the entry lists them, and the cases of
    N-82 (a) to (g). Measured on P6: 2.7 / 2.0 / 2.2 / 6.3 / 7.7 cm at the most in the eight draws (flat 1, relief-3000 7,
    relief-60 5, relief-60 42, river 9); the longest side no crossing is 75.3 m.
    **Mutants: 32, all red**, each against `course.test.ts` alone (no other test reads the file), restored by copy, `cmp`-equal:

    | the brief's thirteen | red in | read |
    |---|---|---|
    | the gate's slide left out | P3 | turns outward by 35.4 degrees |
    | the crossing's slide left out | P4 | 34.6 m against 30.6 |
    | the gate kept as a corner | P3 | the gate has not slid |
    | the point between gate and crossing kept | P5 | a point between them |
    | no Newton step | P6, all five | 0.26 / 10.6 / 0.36 / 0.11 / 0.23 m in the first draw |
    | the turns counted three times | P6, all five (the four named among them) | 0.44 / 10.6 (the eighth draw) / 0.35 / 0.26 / 0.66 m |
    | heights between four cells | P13 | the slope jumps by the whole change |
    | the gain without its cap | P2 | 5.2 m off |
    | the second laying without slide left out | P7 | 'over water' |
    | the turn's price left out | P2 | 2.6 m off |
    | the gates in the edge's order | P11 | no course |
    | the last reading left out | P12 | gates 3 and 6 untold |
    | a long side left | P6: relief-3000 7, river 9, relief-60 42 | 135.8, 106.8, 82.0 m |

    Own, all red: a slide's ends alone in the band; the band, the core, the self-touch and the winding each unread on the
    finished line; the ring of four's pair read twice; two gates at one place; no side halved; an unslid crossing untold; a
    clockwise edge reversed whole; a point beside a gate inward as any other; one pass; a gate however far; no push at a
    crossing; a gate however near water; no departure price; a side that misses its street unpriced; a street in a crossing
    let through; the slide's grid pair not refined. Five of them were green at first (halving, the reversed edge, the push,
    the street's price: their cases were replaced; the wide river's rule came with its case).
    Not pinned one by one: the prices of a side near the band's limit, over water or the core, and of a turn above 55
    degrees. They steer the search; the finished line's laws are read apart from them.
84. **N-84 the reasons (J290).** `few points`, `a street in a crossing`, `turned inside out`, `touches itself`, `over the
    core` and `out of the band` each have a hand case. **`over water` was found by no input as the answer**: tried were
    ponds of 25 to 80 m radius at 28 places on and beside the edge, some with a toothed bank, and 56 rivers; it shows inside a
    course (relief-60 42's slid laying) and with the halving taken out. The study met neither the core nor the band; here the
    core needs a core that reaches across the edge (unlawful input), the band a river 600 m wide (LAWFUL).
    Classes: rings under some 50 m radius, a street in a river, a core across the edge and an edge that is not rounded (a
    neck 6 m wide) are inputs no stage of a walled town hands in; the caller's traced way back answers them (S10).
    **LAWFUL and refused, for the session with S10**: (i) a river wider than the band can cross straight (600 m on a ring
    of 600 m radius); (ii) a pond some 100 to 120 m across that the edge cuts through its middle: `crossWater` reads it as a
    graze and follows the shore, which leaves the band. (ii) is `crossWater`'s reading (`GRAZE_RATIO`), S8's file beside
    this round; nothing calls the function yet.
85. **N-85 for S10, stated.** A `Course.crossings` entry that is not `clear` is no lawful water gate and is handed on as
    `crossWater`'s are: the caller refuses it. The line holds sides under 20 m beside gates and banks (the README's section
    8 has the design's sentence). `inBand` accepts a side up to half a centimetre over `bandLimit`, which is a centimetre
    inside the band; `bandBreaches` proves the limit itself, so a caller that reads it may name a side the course holds.
86. **N-86 foreign, for the session: the content scan.** `corepack pnpm scan` ends with one unreviewed hit, not this
    round's: check `list` (list 154, a column) at `packages/layout/src/districts/s6.json:7` (M0-e-04). This round's own text
    gives none.
