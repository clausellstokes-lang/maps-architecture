# Two hill towns that fail the bridge check, and why the check is wrong (Q258, 2026-12-22 to 23)

Of 1 200 full-size hill towns two fail the bar `spans`: relief-60 `coarse` 290 and 297. Two seats of workflow wf_eb2c4703-4e6 read them: a tracer (`trace.md`) and an independent
reader who tried to break the diagnosis (`second-reader.md`). **Both maps are right. The harness counts too strictly in one function, `bridgeReceipt` of plat/bench/src/site/receipts.ts (owner M0-e-06).**

- Seed 290: a back street ends on the river bank 2.8 cm from the end of a crossing place that no road uses. It crosses nothing; the check asks that no street at all stands there.
- Seed 297: the district line round the town crosses a bridge, so its deck is stored as two edges in one straight line; the check asks for one edge.

**The repair, ready:** `final.patch` (receipts.ts, 40 lines in, 7 out) and `spike-test.patch` (bench/test/site/spike.test.ts:137 and :144). The tracer's own first text is superseded: it would have raised the false alarm again
once M0-a-05 S21 writes the kernel's `shape` row at such a crossing, and its 26 cm tolerance let a bent deck pass. New tests: the two real places as fixtures of milliseconds (`exact.mts`), the twenty hand-built rivers
(`twenty-rivers.mts`; fifteen of the cases are planted faults that must stay red), a bent deck, a crossing at the perimeter's own point. One choices row that refines C-0271 (6): "A built bridge's span is its way's edges
between its two resolved deck ends, straight along the deck within 2 cm, with nothing at a vertex between them but district bounds, the kernel's own `shape` row aside. A site is clear when none of S4's ways meets its
deck ends; a street S5c ends on that bank is no use of the site."

**When it lands:** with M0-e-06's last round, directly before run R2 of the final runs. Any edit under plat/bench/src/site turns `summary.test.ts`'s digest test red until the 800-town summary has run again (C-0453 (3) (a)):
that one test is declared red between the two. It moves no map.

**The design (J855):** a deck is the way's own EDGES between its two ends, one as laid, more where a district's bound crosses it (§2.2 rule 7, §4.2, J-P40, J-I12, which now agree with the invariant's row of §5.3); the
settlement perimeter is one closed ring that crosses what it meets (§4.5).

**For later milestones:** M1-net-04 lets streets build bridges: the receipt must then read the final list of bridges, not S4's. S5a's own guards (growth/boundary.ts:680, :728, :739) read a deck as one edge too; a wall
that a town grows after S6 could meet a crossed deck, and would take its gate at the perimeter's vertex in mid-river when that lies within 52 cm of the crossing (read from the code, not run; not reachable in M0).

Paths in the two pages that begin with /home/user/maps-scratch are the readers' own scratch and are gone.
