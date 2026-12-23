# The refuter's report and what was done (2026-12-22)

A fresh agent (model and effort as the brief asks) got the claim, the prototype and today's code, and none of my conclusions beyond the README of that hour. Its verdict: **"The claim is broken in part."** It was right. The
prototype was changed, and every figure in the README is from the changed form unless marked. Nothing was argued away.

| # | finding | stands? | what was done |
|---|---|---|---|
| 1 | A stress district (seed 13, curved 57) the planner accepts and both writers refuse; with the loader the district was left uncut | **yes** | The kernel's placement rule falls back to a street's nearer end where a split would leave a corner too tight; the plan split anyway. The rule is ported (`proto/place.ts`). The face now equals the ladder's. The commit rung now works for the loader and for groups (`proto/check.ts` `guarded`, `stage.ts` `handle`) |
| 2 | `driftBeyond` fails on 8 blocks of 60 new small towns (today 2): my neck rule left parts of 3.4 – 3.9 m² joined | **yes** | The rule is widened (`proto/pinch.ts`). Fusion 61 had another cause, a later group's lane at a block's corner: the second reading at the stage's end (`proto/par.ts`). Further CITY towns then showed that the rule measured to a rounded point; it is measured exactly now. The clause is **not** at 0: 2 blocks on 60 small towns, 1 on 24 fresh CITY towns. README section 3 says why |
| 3 | Fusion river 23: the plan is not the ladder's; it takes a cut the ladder refuses because its end lies nearest another face's street | **yes** | The landing now searches the district's whole copy. River seeds 1 – 40, both kinds: all equal |
| 4 | The four-arm share falls in fusion towns (64 small towns, p ≈ 0.01) | **not on a larger sample** | 240 CITY towns, 20 124 against 20 138 such junctions, share −0.3 % [−2.1, 1.4]. On 240 small towns it still reads −7 %. README section 3 shows both |
| 5 | The loader writes lane steps of 25 – 26 cm that `insertChain` refuses, and the proof cannot see it; the proof never ran in the proposed form | **yes** | Both tests added to the proof (lane steps, clearance); the proof runs before every write of the timed form. With the 26 cm rule off, the loader's town now ends with the ladder's digest |
| 6 | Workers hang or throw when a work-limits table is handed in | **yes** | The three limits go as numbers; a worker's failure or a minute's silence is an error. The refuter's own case now finishes with the same digest on 0 and 2 workers |
| 7 | "Today" was timed in a slower hour than the prototype | **yes** | All timings taken again, today's code and the prototype in turn: 59.6 / 68.6 s today, not 75.0 / 84.6 |
| 8 | Sentences that say more than the prototype does: the reference length at the entry, "the outline still stands", the commit rung, the block-floor expectation and work limit of the batch | **yes** | The reference length is now read at the entry. The other three are marked "not in the prototype" in the draft, or are lines of the rounds |

**Its suspicion, left open.** `LeftFaces` in the prototype's loader changes before a batch can fail. Forced roll-backs of its and of mine came out right, but this was not proved. In the built loader the reading belongs to the transaction.

**What it attacked and could not break:** one root for 10 towns in 7 variants of workers and process history; the write order reversed inside a group; a forced roll-back of a group's batch, 12 of 12; loader against `insertChain` on 1 499 of 1 500 stress districts; the three work limits on whole towns.

**Not reached by either of us:** a final face with a hole inside a real town (none met); the Mac; the S5 prototypes beyond four towns.

The changed form has not been given to a second refuter.

# The second refuter: the seven rounds (2026-12-23)

A second fresh agent read the re-cut rounds as their builder would. Its verdict: "none of the three dark layout rounds can be built as written". Checked against the main line and right; the managing seat was asked to hold the rounds, and they were changed:

| # | finding | what was done |
|---|---|---|
| 1 | pins on towns and stress faces cannot be reached from a layout test | a lent folder `plat/bench/test/plan-first/` |
| 2 | S13's 5 s needs the region engine and the scalar judges, which no round built | S11 line 4; S13 depends on M0-a-08 S6, M0-b-02 S4, M0-d-04 S5 |
| 3 | S10 line 2 calls unexported functions; its oracle does not refuse the 25 – 26 cm step | the functions are handed in as an argument while the parts are dark (no new export, J263); `splitFace` is the oracle; the thinning comes first |
| 4 | S11's oracle has no seam, and `exactRead` is not the prototype's region | a lent test switch `faults.kerbRead`, with the bare region |
| 5 | no line pins S8's records | S12 line 1 |
| 6 | the loader's far face and its work counters unnamed | named in the record and proved; `insert.points`, `tx.facesWalked` |
| 7 | the coverage row stands in a dark round | moved to S13 |
| 8 | a group's batch has no scope or limit | written into S13 |
| 9 | smaller contradictions | the d-04 bar split in two; L_ref in the oracle's setting; "whole copy" made to include the arena's content beside the outline. The pool test waits with the workers. The neck rule lives in the kernel (M0-a-09 S24, ruling 2) |

The corrected rounds have not been refuted again.

# The third refuter: the rounds meant to start first (2026-12-23)

| # | finding | what was done |
|---|---|---|
| a-07 S2, 1 | a far face does not exist beyond a frame | -1 in the record, proved by one `recordLeftOf` |
| 2 | the folder's module list is pinned by a standing test | named as the one other file opened |
| 3 | `insertChain` does not refuse a 25 – 26 cm step, it draws the points together (run) | the line says so; `splitFace` refuses |
| 4 – 6 | closed error union; counters unpinned; the digest sees no flag, index item or journal | detail tags; two counter pins; `contentPrint` and the index check |
| 7, S24 1 | the kernel's lint refuses town nouns, an import of `kerb.js` included | said in every kernel entry; S24 writes three small helpers again, held by its pin |
| S24, 2 – 3 | the record's fields unnamed; the files owned by nobody | named; a loan |
| S24, 4 – 5 | **`closeNecks` was not determined by its words** | eight rules, tried against the prototype on 164 towns: every neck the same |
| S24, 6 | "the clause reads 0" contradicts the README | reworded |
| S10 | the manifest line; the proof needs the ladder's lists | brought by S10; the proof is the kernel's now, the block test S12's |
| S11, 5 – 6 | `cut.interior` hangs on the block's id; the table holds no lower block area; a dark round edits standing files | draws and ids move together; the square of the lower block depth; that half moved to S13 |

**Second reading (the same refuter, at 33498a53):** every earlier finding resolved; S2, S24, S3, S10 and S11 lines 5 and 6 stand with wordings, all taken over. The two that mattered: rule (3) of `closeNecks` left out the wrong point ("equals r[i]" for "equals q"; the prototype and the trial had it right), and the net did not hold a vertex standing free inside a face, which `splitFace` refuses a cut near. Rounding half away from zero is the kernel's rule; the trial used the usual rounding, and the two differ only at exact halves.

# The fourth refuter: M0-b-02 S4, M0-d-04 S5, M0-b-03 S10 (2026-12-23)

S4 did not stand (its pin lay out of its folder's reach, it had no old form to compare with, one mutant had no place in the code); S5 and S10 stood with wordings. All eleven findings are taken over. S10's pin was false as worded: a neighbour's lane splits a shared street, so the copy is now compared district by district, at the district's turn.
**It also found a gap in the bound M0-a-07 S2:** the record had no vertex rows, so junctions and portals would have gone back through `splitThrough`. The prototype's loader writes them. Added to S2 and S3.

**Its second reading, S11 to S13 (at 1f344544):** S11 line 6 and one fixture of line 3 did not stand, nor S13 until four loans were named; the rest stood with wordings. All eleven findings are taken over. The ones that mattered: line 6 did not say what becomes of the other piece of land when one is cut; the supposed cause in line 3 was the reverse of the kernel's rule; the commit rung's two test means could not force it; S13 would have turned M0-b-02 S4's own test red; S10's test hook does not exist (corrected before S10 is bound).

**Its third reading (at 8e2dee07):** no entry falls; S12 stands, S10, S11 and S13 with wordings, all taken over. It withdrew its own guess at the cause in S11 line 3 in favour of the case child FN measured.
