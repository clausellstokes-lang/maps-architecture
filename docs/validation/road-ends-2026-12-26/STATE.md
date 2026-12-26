# State of the trial (child HW, M0-c-03 S13), for a seat that goes on from here

- Base 73647546. The prototype is `prototype.patch` (apply on that tree, `plat/packages/layout/src`). Its centre is a new file `enceinte/passage.ts`.
- First count, 102 towns (`towns102.txt`, a third of every family), an EARLIER form of the patch: gates that zigzag 500 -> 28, hooks at the square 133 -> 7, bridges that bend 10 -> 2 of 17, road on the wall beside its gate 32 -> 8. Worse by more than three towns: narrow forks 7 -> 12, short dead ends 87 -> 92, walled land far from a street 48 -> 55 (`compare-first-count.md`).
- Since then: a new stretch keeps off the other roads and joins them at 30 degrees or more; a road goes straight from a gate on a quay to the deck; a last resort where the kernel refuses the batch. Without the first, relief-3000 7 had no map in one intermediate form.
- Second count, 300 towns (`compare-second-count.md`): gates 1 525 -> 82, hooks 355 -> 29, bridges 45 -> 6 of 67 towns, road on the wall 89 -> 22, narrow forks 20 -> 19 towns, no town lost. S5 on 24 towns, best of two each by turns: -0.4 %, S3 +6.4 % (cured since, not timed again).
- Then the turn into a deck was counted when a passage picks its direction: river 62 and relief-60 15 are straight.
- Running: a third count on the 300 with the patch as it stands; M0-c-04 S17 with M0-c-03 S12's prototype alone and with mine (`s17-s12-alone.patch`, `joined-with-s17-s12.patch`, 102 towns); the near tests.
