# State of the trial (child HW, M0-c-03 S13), for a seat that goes on from here

- Base 73647546. The prototype is `prototype.patch` (apply on that tree, `plat/packages/layout/src`). Its centre is a new file `enceinte/passage.ts`.
- First count, 102 towns (`towns102.txt`, a third of every family), an EARLIER form of the patch: gates that zigzag 500 -> 28, hooks at the square 133 -> 7, bridges that bend 10 -> 2 of 17, road on the wall beside its gate 32 -> 8. Worse by more than three towns: narrow forks 7 -> 12, short dead ends 87 -> 92, walled land far from a street 48 -> 55 (`compare-first-count.md`).
- Since then: a new stretch keeps off the other roads and joins them at 30 degrees or more; a road goes straight from a gate on a quay to the deck; a last resort where the kernel refuses the batch. Without the first, relief-3000 7 had no map in one intermediate form.
- Running: all 300 towns with the patch as it stands. Not run yet: the package's tests, S5's time on a free machine, the count with M0-c-04 S17 and M0-c-03 S12 laid.
