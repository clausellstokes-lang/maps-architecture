# M0-a-11 S9 — the refuter's review of the draft (2026-12-22)

**Verdict.** The river half (LINE 1) stands. The clearing half (LINE 2) does not stand as written: it has a hidden defect, and it
leaves lawful faces lost at 0.5 % of a family the draft never tried. Four must-changes, five should-changes, three notes.

Run in `/home/user/maps-scratch/spec-wt/plat`; my probes are in `probe-rf/`, my variants in
`packages/kernel/src/skeleton-rf-*`. "Prototype" is `packages/kernel/src/skeleton`. Commands are
`node --import tsx --conditions=plat-source <probe> …`.

`probe-rf/hp.py` is a skeleton of my own: Python, 60-digit decimals, coincidence 1e-25, none of the engine's millimetre rules. It
compares, for every pair of input edges, the length of the arcs between them with the kernel's graph.

## Must change

### 1. The clearing silently skips every arc shorter than 1 cm: `ratio()`'s floor

The draft says "the division through ratio()", and the prototype does `ratio(±w − o, uu, 'area')`, `uu` being the arc's squared
length. `ratio()` refuses a denominator below 1 (`num/ratio.ts`, RATIO_FLOOR), so `f.ok` is false and the node is left where it is
whenever the arc is under 1 cm. `coalesce.ts` and `engine.ts` scale by a power of two for exactly this reason. Sub-centimetre arcs
do remain: the engine's own graph is one of those cleared, and coalescing refuses clusters wider than 1 cm.

- By hand (`probe-rf/short.mjs`): an arc 0.8 cm long, a node 0.02 cm above it, its neighbour below. Prototype: `null` (nothing
  moved). The same pass with numerator and denominator scaled by 2^40: the node goes to 0.15 cm below.
- On the 271 faces of finding 2 (`probe-rf/lost.mjs`): prototype 271 lost, scaled division 211 lost.

**Required.** Say that numerator and denominator are both scaled by 2^40 (as `quot` does), and why. Pin the hand graph above; the
mutant is the unscaled division.

### 2. Lawful faces are still lost, so "0 left" is a property of the families tried

New family `conv` (`probe-rf/fam.mjs conv <seed> <secs> <out>`): 3 to 9 notches of 5.1° to 16° whose tips point at one centre, the
tips off the common circle by 0 to 6 cm.

`fam.mjs conv 2 60` → 57 085 faces; head loses 3 004; **the prototype still loses 309** (307 `planarity`, 2 `faces`, by the first
reading's cause). Seed 1: 115 of 19 841. Of the 309, **271 have every corner at least 5° and every vertex at least 26 cm from every
other edge**, so they satisfy the arena's own bounds (§3.2, §3.6). README §7's limit ("a ring whose own parts pass within about
1.5 mm … no arena face is one") does not cover them. I found no M0 stage that makes such a face; I also have no proof that none
can, and the brief's rule asks for one. With wedges of 20° to 110° (`wide`) it is 1 of 33 583.

The smallest, 15 vertices, vertex clearance over 26 cm (`conv-2#29350`):

`[[-4018,207112],[-1236,208991],[-3808,206834],[-196,205730],[-1122,208954],[133,205844],[2299,208937],[-1056,209053],[2293,209285],[20,212301],[-1126,209149],[-313,212403],[-3884,211174],[-1240,209109],[-4084,210888]]`

In all 271 the fine reading ends `ok`; only the clearing fails. Several nodes and arcs pass within millimetres of one another near
the centre, so moving one node puts it, or an arc it ends, inside 1.5 mm of another. The causes are in the draft's rules:

| clearing | lost of 271 |
|---|---|
| prototype | 271 |
| + scaled division (finding 1) | 211 |
| + the pass repeated, at most 8 times, validator asked after each | 57 |
| + the side taken by the majority of the node's neighbours, not the first | **12** |

The last variant (`skeleton-rf-scalerepmaj`) still validates all 14 stress faces and all 93 hard river faces. Its 259 rescued
faces all agree with the 60-digit skeleton (worst difference 1.13 cm), and on a fresh seed it loses 6 of 19 365.

**Required.** Adopt the three changes or something at least as good, add `conv` to LINE 3's families, and pin at least
conv-2#29350, #14595 and #18005 (all 271 rings: `probe-rf/conv26.lost.jsonl`). The remainder is either cured or carried under the
rule, named with a proof. Strike README §6's "one pass gives the same outcome as four on every set": it is false here.

### 3. The mutant "the pass run in an earlier reading as well" is misdescribed

The draft says only a would-be downgrade ends sooner and `events` moves, or that the mutant is equivalent. In fact it **moves results
that validate today**, because a clearing after the strict reading takes over a face that the tolerant or coalescing reading now
validates. `skeleton-rf-early` under the item's own tests: 42 red of 159, among them golden.test.ts's corpus 1144 and 1840 and most
of spike-class.json's `fixed` digests; on the corpus `cmp.mjs … spine corpus` gives `"moved":2`. (Two of the 42 are likely only 5 s
time-outs on the loaded host.)

**Required.** Say that it breaks the round's first bar and dies on golden.test.ts and spikeclass.test.ts. As written, the text
invites a builder to accept it as harmless.

### 4. The proposed §3.8 sentence promises what the pass does not do

"… is moved to 1.5 mm from it, on its own arcs' side."

- **The distance is not bounded.** A node near several arcs is moved once for each. Over the 2 695 rescued `conv` faces the furthest
  move is **7.16 mm** (`alonerf.mjs`); README §4's 1.47 mm holds for its 14 faces only.
- **The end state is not guaranteed.** After a later move the node may stand under 1.5 mm from the first arc again.
- **"Its own arcs' side" is undefined** when its neighbours stand on both sides of the arc's line.

What the sentence admits is nevertheless a right skeleton. No arc is added, removed or relabelled, and I compared every rescued
face of every family below with the 60-digit skeleton and found no wrong topology.

**Required.** A sentence that states the bound and the judge, for example: "… its nodes standing within 1.5 mm of an arc they do not
end are moved off it, toward the side most of their arcs lie on, in at most N passes; no arc or face changes, and the validator,
unchanged, judges the moved graph, whose nodes must still keep their heights within 1 cm."

## Should change

5. **The mutant "(a) reverted → (i)" does not kill all of pin (i).** With `eps` back at the extent's scale (`skeleton-eps`) the three
   rivers and 285~1.29 are lost, but the fusion river seed 7 still validates, because the clearing rescues it. It is lost only with
   the scale reverted AND the clearing off (`skeleton-rf-epsnoclear`). Name the three rivers as that mutant's pins. To pin seed 7 to
   LINE 1, read it in the `fine` reading directly, without the clearing.
6. **The side rule is ambiguous.** "The one a neighbour of the node stands on" does not say which neighbour. The prototype takes the
   first in arc order, which is worse than the majority (finding 2). State the rule and the tie.
7. **spikeclass.test.ts is not named among the updated tests.** It asserts `DATA.reported.length` = 4 and the class counts, and that
   each `reported` face is a downgrade. tolerant.test.ts needs the rings and first cause to stay in `reported`. Say which key the
   cured faces end under and which assertions change.
8. **`eps`'s ground is off by two.** "Some fifty units in the last place of the lattice's largest coordinate" holds at 2^23. The
   engine works relative to the bounding box, up to 2^24, where 1e-7 is about 27 units. The constant is sound; correct the text.
9. **LINE 3's bar (4) is weaker than it looks.** The stress generator puts at most two features on a side. Simple shapes make the head
   fail far more often: `comb` (3 to 14 near-parallel notches) about 1 in 100. Add `comb` and `conv` to the families.

## Notes

10. README's table and §2 still hold @@ placeholders, so I could not check those numbers.
11. The work law through four readings: I could not exhaust it. The worst share I saw is 0.51 (the author's is 0.65). A counting
    argument agrees: an edge event removes a wavefront vertex and a split adds one, so a reading spends about n + 2h events, and
    four spend about 4n + 8h, under 4(n + r) + 64 since each hole has at least three reflex vertices. Worth a line in the notes.
12. The √2 · 1 mm argument holds for one node and one arc that do not move afterwards: each rounding is at most 0.71 mm. It says
    nothing once either moves again, which is finding 2.

## Tried, and not refuted

- **The mechanism.** `first.mjs` on relief-3000 coarse 285: strict event 49 at t 499.98521202, the ridge vertex (419, 6) next at
  499.98522564, 1.4e-5 later, as the draft says.
- **The pins against the head.** All 18 faces of faces.json are lost by the head and validated by the prototype.
- **The other mutants.** `near` loses 285~1.29; `half` loses multi-13#231, multi-1#1383 and multi-6#52; `noclear` loses all 14;
  `fine` first turns golden.test.ts red; a fresh law for the fourth reading gives 102 events where the law + 1 is 93. For `fold` and
  `ownside` I read the author's log only.
- **Nothing earlier moves.** The diff leaves the three earlier readings' values alone, and in over 400 000 draws of my families no
  result the head validates changed.
- **Wrong skeletons that pass.** None. I compared the 18 fixtures, 19 of the 80 known-river faces (my time limit) and every face
  rescued in the `channel`, `taper`, `straight`, `islands`, `close`, `comb`, `multi2`, `opp`, `tee`, `wide`, `square` and `conv` runs with the
  60-digit skeleton. The largest difference in an arc's length was 1.55 cm on rescued faces (1.79 cm on faces the head already validates), the size coalescing makes. The checker's
  `independent()` finds no crossing in the 2 695 rescued `conv` faces.
- **Other families, 0 lost after the fix:** channels and tapering channels, near-straight banks up to 900 half-widths long, channels
  with islands, islands 28 to 80 cm from a bank, grids of square holes under exact Pythagorean rotations (also read by `fine` alone),
  combs, dense notched rectangles, opposed notches, street crossings. The 80 known-river faces: 0 lost.
- **Cites.** Those I opened (engine.ts, skeleton.ts, validate.ts, coalesce.ts, the notes' rows, the test files) are there and say
  what the draft says.
- **Outside the owns.** By search I found no test elsewhere in plat that pins a natural validator failure or lists the folder's files.
  I did not run the other suites.
