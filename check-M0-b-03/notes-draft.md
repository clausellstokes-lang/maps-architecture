## Hardening round S12 — the closing check's notes (lane `check/M0-b-03-close-s12`, 2026-12-25)

The verdict is `checks/M0-b-03-s12.md` (FAIL on one line, a pin: what a grouped run hands on is held only against a second run of
the same stage; no change of the source asked). The rows below are the check's other findings; none is a blocker under the brief's
rule. "Survivor" means a targeted mutant of this check (42 on the round's five sources, two follow-ups) that the four hand files and
the town pins left green. Scratch: `/home/user/maps-scratch/waves/check-M0-b-03/` (`plan.md`, `mutants.py`, `mutants-table.md`,
`mut/`, `abs/`, `probe/`, `city/`, `near/`, `related/`).

| id | observation | suggested handling | milestone |
|---|---|---|---|
| S12-c1 | A plan without a lane that opens a batch which writes nothing is not seen: with `const laid = items` in `loaderOf` (W14) the four hand files, `ladder-integrated` seed 1 and `written-integrated` seed 4 stay green. `write.test.ts` 'a plan without a lane writes nothing: no batch' reads the arena's version alone, and an empty batch leaves it | hand the loader a door that counts its calls (the test beside it already has one) and ask for none | M4 |
| S12-c2 | Today's form's result not entered into the stage's seams and ways is not seen (W18: `townStage.today` without `enter`): the squares of `commit.test.ts` have no seam, and nothing planned after today's form reads its ways | in the fix round of the verdict's line (its pin (c)): `asToday` once on a fixture with a seam | the round's fix |
| S12-c3 | `writtenTowns.ts` counts a piece read again whose recorded part is not the finished part that holds the old seed (`since`) and does not hold the count; PENDING the figure of the checker's NEAR run | hold `since` to 0 on the pins' towns, or to the pieces a later group's lane end reached, named | M4 |
| S12-c4 | For the session: the builder's ledger row L-1159 discloses one `git --version`, against the rule that no seat runs git; nothing of the repository was read or changed | the session's | — |

**Counts of the check's own runs (an empty pass is no pass).** PENDING `near/*.log`, `city/*.log`.
