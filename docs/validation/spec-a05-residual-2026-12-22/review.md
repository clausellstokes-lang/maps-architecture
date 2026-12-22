# Refuter's review of spec-M0-a-05-s18.json (2026-12-22)

READ: the draft (five lines whole), README, measured/, probes/, the pristine `insertChain.ts`, `crossings.ts`, `snapRound.ts`,
`rewalk.ts`, `placement.ts` at `origin/wip/seed-router`, ARCHITECTURE §3.6 / §3.10, N-43, N-58, the S14 / S15 verdicts (the
survivors' rows). RAN (in spec-wt, my probes `zz-ref-a/b/c.test.ts` and `zz-ref-engine.ts`, a copy of `zzengine.ts` whose
rows can be widened one by one; outputs in `/home/user/maps-scratch/ref-*`): two constructed counter-examples; the 48 U2
cuts re-certified; the certificate on the kernel's own commits (14 967 segments); the 105 YES builds rebuilt with a
retrace check; LINE 2's condition on 20 000 census cases.

## Changes

**R1 — BLOCKING — LINE 3, README §1 (A): the certificate is UNSOUND (thin gaps between edges that share no vertex).**
README's completeness step says "Two edges that share no vertex stand ≥ minEdge apart (§3.10 …), so the only sub-lattice
gaps are wedges at a shared vertex". False: §3.10 exempts a vertex from every edge at its NEIGHBOURS. Counter-example T1 (L0,
the 4 000 frame): run A (100, 2000)–(3900, 2000); run B (100, 2000)–(1000, 2001)–(2900, 2001)–(3900, 2000). `allProblems` = []
on this arena. Chain (2000, 1000) → (2010, 3000):
`certify` = **cut**, wall (100,2000)-(3900,2000); the draft's own `buildChain` builds free – seat (2005, 2000) – seat
(2030, 2001) – free, with fidelity, allProblems and dissolvable all []; the kernel **commits it today**, same three judges [].
Cause: `certify` computes the admissible seat–seat arc between two non-sharing hosts but records it only `if (sharing)`
(`pairJoin`). A seat–vertex arc across such a gap is missing by the same reasoning (not run apart).
REQUIRED: join every admissible seat–seat arc whatever the hosts share, and every admissible seat–vertex arc; correct the
README sentence; pin T1 as CONNECTED, with a mutant that restores the `sharing` test. The measured cuts survive this fix:
48 / 48 U2 rows are still cut with it (`ref-cuts.jsonl`, field `pair`).

**R2 — BLOCKING — LINE 3, README §1 (A) rows (1) and (2): one segment is certified as if the chain's other segments did not
exist.** `unsplittable`, the partner test, the vertex half of (iii), `needs > 2` and the conflict pairs all let a vertex gain a
neighbour only through a gate inside THIS segment's band. Another segment of the same chain can give it one. Counter-example T2
(L0): wedge (3200, 2020)–(200, 2000)–(3220, 2000), `allProblems` = []; chain (3190, 2500) (3240, 1500) (1700, 1500)
(1700, 2500). `certify` on the third segment = **cut** ("(3200,2020)-(200,2000) L0 no seat"); the kernel **commits the chain
today**, all three judges []. By reasoning (the committed route was not printed): the first segment runs beside both far ends, and an edge joining them restores the exemption the
split ends, so the arm can be split at x ≈ 1700. So "one cut segment and the chain has no lawful commit" does not hold, and
`unsplittable` is not a necessary condition of §3.10 as coded. `needs > 2` also fails at a knot, where a vertex can have
more than two route neighbours.
MEASURED on the 48 U2 rows: with the gates and partners of ALL the chain's segments admitted, **31 stay cut, 17 become
connected** (`ref-keys17.txt`). By rule: all 8 conflict rows reopen by the conflict exemption alone; 2 "no seat" rows
(5309 constructive 6910, 7901 random 3102) reopen by `unsplittable` alone, T2's shape; the other 7 only when several rules are
widened together, my coarse partner rule among them. My reading is deliberately over-wide: the 17 are UNPROVEN, not shown routable.
REQUIRED: read every exemption over the union of the chain's bands (or certify the chain jointly); re-run; restate the counts
(proven today: 17 U1 + 31 U2); move what is no longer cut to OPEN; pin T2 as CONNECTED. LINE 3's conflict pin 5309 random
564 way:b1 is one of the 17 and cannot stand until re-proven. −8009 mandatory 9892 (one segment) stays cut.

**R3 — BLOCKING — LINE 1: 43 of the 105 'routable' cases never reach the gate route as drafted.** The line runs the reading "on the
segment pass 5 is refusing" and says a retrace is never committed. In 43 YES rows (12 mandatory, 31 optional: census-table
column 'pass-5 end' = `retrace`) the fifth pass ends at the chain-level `REENTRY_DETAIL` ("the chain re-enters its own path",
insertChain.ts:1185): no segment is being refused there, so there is nothing for the reading to run on. The spec's own
builds do not avoid the retrace: 48 of the 104 gate-only builds walk an edge of the chain's own path twice (parity of the
walked edges, `ref-roles-*.jsonl`), 8101 random 942 way:b1 plainly ((1023, 435) → (1046, 401) → back to (1023, 435)).
LINE 1's own pin **20261013 mandatory 7785 way:b1** is one of the 43 and its build retraces.
REQUIRED: judge every YES build for a retrace (`buildChain`'s judges have no such row) and restate the counts LINE 1 may
claim; replace the 7785 pin with a case that builds without a retrace; say what happens to the 43 (OPEN, or a stated change
of where the reading runs).

**R4 — BLOCKING — LINE 2: the declared shift is far too small.** As drafted ("before the first pass", every chain) the test also
overrides refusals that are not for the bound. On seed 5309, 10 000 cases each, chains that meet the condition and are
refused today with a code other than E_LEVEL: `mandatory` family 73 (E_KEPT 26, optional E_BELOW_MIN_ANGLE 34, optional
E_BELOW_MIN_EDGE 12, bound 1); `random` family 163 (E_KEPT 28, E_BELOW_MIN_ANGLE 92, E_BELOW_MIN_EDGE 42, E_DEGENERATE 1). The line
declares "bound → E_LEVEL" and 17 rows. It would replace true kept-content refusals and the optional class's precision codes,
which F-NUM's ladder reads (§3.6 *Chain classes*).
REQUIRED: apply the test only where the final result is `boundRefusal`, just before the fifth pass (the 17 rows move,
nothing else, and no other chain pays the query); or declare the whole shift and have it ruled.

**R5 — MINOR — LINE 1: "have a lawful in-bound route" overstates the 59 optional cases.** README §5 says the build does not read §3.6's
wedge rule and that 27 of the 59 end at a class precision rule. Say "built under the hard rows; the class rules unread".

**R6 — MINOR — LINE 3: hot pixel read on the wrong edge.** `certify` tests (i) against each SUB-edge; the design ("the existing edge's
route at the edge's own level") and `placeOnRun` test the whole run. Where a run carries finer vertices off its line, a lawful
seat can be excluded. By reading, no counter-example run. Widening the test to 1.42 cm alone reopened none of the 17.
REQUIRED: test the run's own-level route.

**R7 — MINOR — LINE 3 (2): the soundness property's cost is unstated.** `certify` on every segment of every commit took 480 s for 980
`mandatory` and 922 `constructive` cases, two processes side by side (long walks skipped). A 1 000-case slice of every
family in two projects does not fit an ordinary test. State a slice size and a time limit, or make it a chain step.

**R8 — MINOR — LINE 3: withdrawing noSeatS "in the notes" leaves it asserted in code.** `router.test.ts` still expects
`noSeatS` = `NOSEAT_S.has(id)`, i.e. TRUE on integrated-751 and flat-16. Name that assertion and the set as part of the change.

## Tried and NOT refuted

- The certificate against the kernel's commits: seed 8009, `mandatory` and `constructive`, 4 958 committed chains, 14 967
  segments, 0 cuts. R1 / R2 are rare in the families; T1 / T2 are hand-built arenas (raw writers, `allProblems` = []).
- LINE 2's proof: 0 commits among the chains meeting the condition in the 20 000 cases.
- Conflict pairs within ONE segment, a third seat included: the apex argument held by hand; only R2 breaks it.
- Closed points: finer faces and finer edges are kept content in the kernel too (E_KEPT, snapRound.ts:327 – :367); outside L0 is
  §2.2 rule 2 (rewalk.ts:478). The start / end sets (5 710) cover the bound plus the lattice step.
- integrated-999 and relief-60 183 (default, coarse): one-segment chains, so R2 does not touch them (R1's fix not re-run on them).
- The 105 builds: 104 rebuild without relay points, as stated. The table counts (46 + 59, 17, 40, 8, 26; ten U1 rows ending
  E_LEVEL) and the insertChain / snapRound / crossings / placement / rewalk line numbers I checked are right.
- Owns: no line needs a file outside them.
- NOT CHECKED: LINE 5's proposed fixtures beyond the mutants' texts and status; LINE 4's cited figures; LINE 1's mutants
  (nothing is built to run them on).
