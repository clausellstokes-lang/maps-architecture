# M0-c-05 S11, trial: faults met in more than one town of a hundred

Base bd838664, S1 to S5 of 176 runs: flat CITY 1-60 and 149, river 1-40, relief-60 1-30, the 44 registered runs (plain 1-24,
900 ha 1-10, small 1-10) and plain 43. Every instance (town, ways, coordinates): trial/base-instances.txt.

1. **A STREET THAT LIES WHOLE ON ANOTHER.** New: no queue row has it. A branch and its parent leave one knot and both are drawn to
   the same foot, so the second is laid on the first over its whole length, 6.7 to 29.1 m, both ending in a T on one way. 35 pairs
   in 32 of the 176 runs: flat CITY 6, 10, 17, 39, 41, 46, 52, 55; river 1, 5, 10, 12, 21, 24, 26, 31; relief-60 2, 3, 4,
   8, 10, 16, 23, 25; plain 5, 14, 20 (twice), 23, 24; 900 ha 2, 4, 7. Cause: `attempt` (legality.ts) asks
   `leavesFlat` of the step's own line, and of a moved end only behind a crossing (`open`: `g.c === c ||`); a foot taken from the
   step's START is never asked, and the way that stands at the start is `ignored` by `blocked` and by the clearance.
2. **A LANE SHORTER THAN ITS CORRIDOR IS WIDE** (Q310's second half): 18 lanes, 0.4 to 2.9 m long and 3 m wide, in 18 of 176 runs.
3. **THREE WAYS ON ONE VERTEX, AND A PAIR OF THEM THAT NO JUNCTION NAMES** (each is joined to the third): 23 vertices in 22 runs.
   It moves records alone. The row's own form, two ways with nothing between them, stands once (flat 149).
4. **TWO WAYS THAT SHARE A PIECE OF 27 TO 53 CM, one end of it named by no junction** (Q363): 11 pieces in 10 runs: flat 18, 51;
   900 ha 3; plain 24; relief-60 3, 20, 30; river 10 (twice), 21, 25. It moves records alone.
5. **To be ruled: a street that runs on for less than its own width behind its last junction** (0.3 to 6.0 m past a way it
   crossed): 319 dead ends in 142 of 176 runs. The base's tests pin one such end (edge.test.ts, 30 cm), so the trial counts it and
   measures its cure apart; it is not in prototype.patch.

Ruled on by the managing session on the same day: 1 is Q387 and the round's LINE 1; 2 is LINE 4; 3 and 4 have one cure, LINE 2; 5 was measured
apart and stays out (it redraws plain 21): trial/README.md.
