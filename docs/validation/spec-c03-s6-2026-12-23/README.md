# M0-c-03 S6: the main streets' stage, six lines (rows Q274 and Q275)

- `round-c03-s6.json`: the round's text. Written by one reader, repaired by a second, 2026-12-23. Its composed entry stands in
  `workflows/lane-prompts/session-fix-cloud/specs.json`.
- `prototype.patch`: the whole change as it was measured, source and tests; it applies on 0c645195 and on bd03d002.
- `towns.mts`, `cmp-towns.py`: derive towns through a stage on two trees and compare them.

What the second reader changed: a street's next chain is landed on the street's own points from as far as 36.8 cm, not 26 (LINE 3: 676 of 1 500 random
merges stand in between, and the first form had 316 of those towns refused; the repaired one none); two chains are read in the same way whichever comes first;
a single course is read with the pins the stage really gives it, its two ends; and it wrote down a fault the round does not mend: in three of 459 towns two
main streets cross and no junction stands there (row Q301).

Not done: the counts over 459 towns were made before the 36.8 cm came in; 403 of them were derived again and came out the same. The builder counts once more on
its own base.
