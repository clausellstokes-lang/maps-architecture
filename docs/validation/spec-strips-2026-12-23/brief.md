# Brief: the wall's strip that never closes in very steep towns (queue row Q280)

For a spec child (workflows/lane-prompts/session-seats/children/launch-spec.md binds it together with this file).

## What is known

Child EY, 2026-12-23 (docs/validation/s8-plan-first-2026-12-22/rounds.md, section "The hill town (Q278)", with its table
tables/hill-towns-loose-setback.txt and the probe proto/hill.ts):

- **All eight** relief-3000 towns looked at (CITY, `default`, seeds 1 to 8) hold **0.7 to 3.8 km** of setback line with the same face
  on both sides: the line that should close the strip beside the wall ends in the open. No lane may cross such a line, so each town
  keeps **1 to 5 blocks of 1.2 to 20 hectares uncut** (`unresolved`).
- relief-60 (seeds 2 to 8), integrated flat (1 to 5) and river (1 to 3): at most 3 m of such line, no uncut block.
- The exact wall strips (`--union`) do not cure it: 0.8 to 2.6 km, uncut blocks up to 14 ha.
- Many free ends stand **7.0 m from a street** (edge roles `way` and `district_bound`), others 0.3 to 15 m short of the wall
  (`wall` and `district_bound`). In seed 1 one line runs 513 m into a block of 39 036 m².
- S9 follows the loose line and leaves out the 6 830 m² between it and the wall, which S8 counts: that is Q278's 1 651 cm.

Nobody has looked for the cause.

## What is asked

1. **THE CAUSE.** At which moment does the line become loose: in the batch that lays the strips (S5a, `layStrips`,
   packages/layout/src/enceinte/strips.ts, called by commit.ts and growth/boundary.ts), or later (S5b to S5d, S6)? Which statement leaves
   it open? Take every loose end of at least four CITY towns, sort them by cause, and count each cause's metres: one cause named with
   its share is worth more than a list. Suspects, none of them proven: the corridor of a main road that runs along or inside the strip
   for a long way (steep ground bends roads so) is cut out of the strip and its own border piece is not laid where another corridor, the
   band's end or the frame cuts it (the comment's RQ5); a road's window and its whole route listed twice (Q244, drafted as LINE 7 of
   M0-c-02 S8, docs/validation/spec-c02-s8-2026-12-22/round-c02-s8.json); a second wall's strip meeting the first's; a street laid later
   (S5b, S5c) that opens the strip; a chain the kernel moves or cuts at the insertion.
2. **IS THE STRIP RIGHT THERE AT ALL?** Say what the design asks for (docs/ARCHITECTURE.md §4.8 strips, §4.4 S5a, choices row C-0033 and the
   module comment of strips.ts) and what a person would expect to see: the strip beside the wall free of plots on its whole length, broken
   only where a road passes through its gate. A road that runs inside the strip for 300 m is perhaps the real fault: then the repair may
   belong to the road (M0-c-03, M0-c-04) and not to the strip. Say which, with figures.
3. **THE REPAIR**, as one round's entry (or a line for a round being drafted, see below), with a pin red today on a town at the test size
   (find one: relief-3000 at the test size takes seconds), its mutants, and the count over at least 8 relief-3000, 8 relief-60, 8 flat and 8
   river towns at CITY before and after: metres of loose line, uncut blocks and their hectares, refusals (never rising), what else moves.
   A guard is owed too: after the strips are laid, a setback edge with one face on both sides is reported by name (never silently kept).

## What is in flight, and whose files are whose

- **M0-c-02 S9** (child FQ, session_01FE9mEwZhsmqYDaCcjA21ic, wip/child-c02s9): the wall anew, laid on a rounded edge, with exact strips as its
  LINE 1. Your repair must hold on that form. As soon as the cause is known, send FQ and the parent ONE short message with it: if the fault is
  in strips.ts, your lines go into FQ's round as lines of their own, written by you.
- **M0-c-02 S8 / M0-c-01 S7** (drafted, docs/validation/spec-c02-s8-2026-12-22/): not yet running. Its LINE 7 (one corridor a road) may already
  cure a part: measure with it (three lines in `layStrips`).
- **M0-c-02 S7, M0-c-04 S7** (child EH, wip/child-c02s7b): in its closing check; read strips.ts and boundary.ts there too.
- **M0-c-03 S6** and **M0-c-05 S9**: small rounds of the session, being drafted; neither touches the strips.

Any change of the walls, their strips or the main roads lands in the ONE CHANGE (J848, J854: walls, main roads and back streets are laid out
anew one time and never again), so what you find must be ready before it: speed counts more than polish. First message to the parent: the cause.
