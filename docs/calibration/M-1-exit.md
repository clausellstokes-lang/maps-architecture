# M-1 — the exit record

Lane `m1/W-19-exit` (Opus 5.6, research-side), 2026-12-22. The clauses are those of `docs/ARCHITECTURE.md` section 16's
M-1 row and of the plan's section 4 (wave 3, item 5). E22 was the pre-audit.

**Outcome: every exit clause is shown.** The reference data stands in `plat/` with its thirteen CrossingRecords. Three things
are outside that sentence:

1. **The commit: the session's, done at the join (section 7).**
2. **`known-defects.json` does not exist yet.** The clause names it, but ruling R-25 makes it M1's file. The 19 rows it needs
   are in `baselines.json`, and E19 holds the entries.
3. **M0's content scan still exits 1 over the tree**: 3 074 unreviewed hits, 8 of them in `baselines.json`. None is in the
   ten digest files, which is what the exit clause asks. The review is M0-k-07's, after Q218.

"Re-run" below means this lane ran it here on 2026-12-22. "Cited" means a named record states it. `captures/` and
`reference/` are not in this clone, so a check that needs them is cited with its date.

## 1 The exit clauses

| # | clause | state | shown by | re-run or cited |
|---|---|---|---|---|
| X1 | every section 13.5 baseline row present with provenance, or descriptive by the ⟨M-1⟩ rule | shown; the `known-defects.json` half is M1's (R-25) | `plat/packages/testkit/baselines/baselines.json`; E15 section 3; E19 | re-run: 491 rows (257 target, 142 descriptive, 92 weakness), all with the four provenance fields; the 19 rows with no value are all descriptive with their reasons, and all in E19. Cited: 26 of 26 ⟨M-1⟩ cells have a row (E15, 2026-10-04) |
| X2 | every band by the band rule, provenance "M-1 ⟨date⟩" | shown | E15 section 4; `E15-baselines.json` | re-run: `rows.py --check` SAME on both files (see section 5), `--red` 5 of 5 caught, `bands.py --selftest` 12 of 12; one band entry per row, 491 |
| X3 | a `docs/calibration/` record per experiment | shown | E01 to E20, E22, E23; E17 section 10 and E23 are the two that E22 found owing | re-run: the files are listed. E21 is kept for W-21, which has not run |
| X4 | every slot of both FTG programmes decoded or recorded failed, with its population marked | shown | E02; `E05-ftg-metrics.slots.json`; `plan.json` | re-run on the records: 28 of 28 slots have a capture, 0 failed, all 28 marked `nominal`. Cited: the README check of each capture folder (E02, 2026-10-03 and 04) |
| X5 | the digest checker's report: 0 code excerpts, 0 reference word lists, palettes or tables, 0 deny-list hits | shown | D-0001 in `plat/CLEAN-ROOM.md` section 3; E17 section 10; `results/W-18.json` | re-run: both twin scans and M0's scan, 0 hits in the ten files. Cited: the reading (`m1/W-18-check`, today); `doc_checks.py` (2026-10-04) |
| X6 | the re-fitted depth rows recorded with provenance "M-1 ⟨date⟩" | shown | E12 section 12, "M-1 2026-10-04" | cited: re-executed byte-identical by `m1/wave3-verify-ab`, 2026-10-04. The fit cannot be repeated in the live tree, because the design cells it pins have moved since |

## 2 What crossed

| deliverable | state | shown by |
|---|---|---|
| `baselines.json` | in `plat/`, countersigned | L-0876; `baselines:check` re-run, exit 0, record pass. Its rows equal the candidate's; only the in-file crossing entry was added |
| `ng-faces.json` (20 hoods, 374 faces) | in `plat/`, countersigned | the same; byte-equal to the candidate |
| `denylist.json` | in `plat/`, countersigned | the same, C1 and C3 only for this kind; G-0001; the planted-token control (`results/W-20-place.json`) |
| the implementer digest, ten files | in `plat/docs/digest/` | L-0875, D-0001; byte-equal to the candidates |
| the seat ledger | 0 missing rows | E23; `results/W-19.json` |
| the variety dispersions and volume 12's rig share | complete | E15 section 5; E01, E13, E14; `plan.py --check` re-run, SAME on both files |

C8 to C10 of `baselines:check` do not run at M0. The research twin's C1 to C10 pass on the placed `baselines.json`
(re-run). Read as whole text, that file also holds 140 number-only 3-gram hits; by ruling R-52 it is read by strings and
keys, which gives 0 with the twin. M0's scanner reads columns differently and reports the 8 list hits above.

**Seats that differ from the plan.** The plan names a Fable read for W-18 and a Fable countersignature for W-20. Both were
done by Opus 5.6 seats, as was the rest of today's crossing.

## 3 The owner-gated items

| item (plan section 5) | state |
|---|---|
| FTG programmes 1 and 2 | approved (J163, J164); 28 of 28 slots done |
| MFCG, three more loads | approved (J161), done |
| MFCG, 30 more loads for S-V12-1 | not taken: J171, on the owner's delegation |
| W-21, the timing loads (3 MFCG, 12 NG) | **not approved**; not run |
| NG, any further load | none asked for |
| the crossing | approved by the owner, 2026-12-22 16:36Z, as J823 records and reads it |
| NG's shapes and numbers crossing (R-14, R-54) | no longer waiting, by J823's reading of the same message; that reading is vetoable |
| the deny-list's 16-digit digests (R-17) | crossed as flagged; J823 does not name this point |
| the commit | done by the session, 2026-12-22 (section 7) |

## 4 What is carried, and to whom

| what | to whom |
|---|---|
| **Q218**: the content scan's phrase rule flags ordinary prose | M0-k-06 first, then M0-k-07 |
| the review of the scan's hits, the 8 in `baselines.json` among them | M0-k-07; by C-0121 it may start in an open build wave |
| the five other runs on this data: M0-b-05a, M0-b-05b, M0-c-07a, M0-c-07b, M0-x-03 | they wait for M0-x-01, which waits for the timing run on the owner's Mac (M0-t-01) |
| spec-notes N-25, N-28, N-29, N-30 and N-31: row selection, the new σ values, the shares and depth rows, the row forms | the same runs; N-28 matters most, because `M0-work.json` still quotes the old σ |
| spec-notes N-22, N-23, N-26, N-33 and N-36: how the deny-list and the crossing files are read | M0-k-07 |
| R-17's request for deny-list version 2, with identifier and phrase classes; requested, not required | the build side, through the session; E16 section 9.7 has the counts |
| W-21, the timing rows | the owner; 18 of the 19 rows with no value are timing rows, and 8 of those are FTG's, whose first-map ones cannot be retaken |
| the 19 `known-defects.json` entries | M1, from E19 |
| the wrong count in `01-ng-sigma-frame.md` line 57 (1 712 of 1 763; the row says 1 704 of 1 750) | corrected after this record (section 6); the digest checker signs the new bytes |
| the ruling that one placing seat signs one row | the session, to enter beside J823 |
| the wave's `landed:verify` | the session, at the close |

## 5 Receipts

All ran in `/home/user/wt-m1c`; outputs are in `/home/user/maps-scratch/m1c/exit`.

* `cross_check.py` on the three placed files: exit 0 each, accepted.
* `corepack pnpm baselines:check` on the three: exit 0 each.
* `corepack pnpm scan`: exit 1, 3 074 hits; the same count after this lane's ledger row.
* `plan.py --check` and `--catalogue-check`: exit 0. `bands.py --selftest`: exit 0.
* `rows.py --check` **stops as it stands** (exit 1): this container's Pillow 13 refuses the spelling of a pattern in
  `derived_graph.py`, which `rows.py` imports for its key names only. Through a scratch wrapper that respells the pattern,
  the unchanged tool exits 0. The tool itself needs the small fix; this lane made none.
* `fit_depth_rows.py --red`: 0 of 6 as expected, because of the moved design cells (X6). It is no evidence either way.
* **Not run:** `doc_checks.py`, the README checks and anything else that needs `captures/`; W-21; `landed:verify` for the
  wave; `make_denylist.py build`, which needs the corpus.

## 6 After the check (appended by lane `m1/crossing-repair`, 2026-12-22)

The independent verifier (`results/crossing-verify.json`) found five blocking problems. Three are repaired in the crossing's
files, and two of those repairs void a countersignature. Until both are signed again, the sentence "every exit clause is
shown" does not hold for the two files.

* **`01-ng-sigma-frame.md`, line 57** now reads 1 704 of 1 750, in the candidate and the placed file. The new sha256 is
  `6204b873baea3f0f82fbc077edad083d8a0e27161dc39af7c0e243c06dbf614c`. Its CrossingRecord and D-0001 still name the old bytes.
* **`baselines.json`**: `scanVersion` in the in-file entry is now the string "1" (volume 12, section 2.3). The new sha256 is
  `ec7152364a2881e04ccb63f53a8d733b013789868aecc2f74a4912e9a70a126c`. `baselines:check` exits 1 on it, record stale and C4.
* **Ledger ids**: `m1/W-20-place` is now L-0874 (was L-0864) and `m1/W-18-check` L-0875 (was L-0865). The old ids belong to the
  M0-t-00 round on the main tree.
* **Not repaired here**: the two tests, `tools/landed/landed.test.mjs` line 658 and `bench/test/scan/scan.test.ts` line 133.
  They are implementer-side files with owners.
* **Still open: the ids.** The main tree has since taken L-0866 to L-0868 as well. E23 section 7 names the script for the join.

## 7 At the join (appended by the managing session, 2026-12-22)

* **Both corrected files are signed again** by a fresh implementer-side seat, `m1/recheck-1` (L-0873; report D-0002 for entry
  01; two CrossingRecords in place of the stale ones, whose bytes were never committed: `git log --all` names neither file).
  `baselines:check` exits 0 with record pass on the three number files. The sentence "every exit clause is shown" holds for
  all thirteen files again.
* **The two tests** were made ready by the session's seam `session/crossing-tests-1` (L-0869 on the main line).
* **The ids at the join** (C-0104; the old ones are the M0-a-11, M0-e-06 and seam rows of the main line): L-0866 is now L-0876 (`m1/W-20-check`), L-0867 is L-0877 (`m1/W-19-exit`), L-0868 is L-0878 (`m1/crossing-verify`), L-0869 is L-0874 (`m1/W-20-place`), L-0870 is L-0875 (`m1/W-18-check`), L-0871 is L-0879 (`m1/crossing-repair`).
  L-0872 (`m1/crossing-verify-2`) and L-0873 (`m1/recheck-1`) kept theirs. Signed text, `results/crossing-verify.json` and the
  lane log name the ids as they stood when they were written. The landed records were written again for the new ids.
* **The commit** is the landing of ledger row J828. One placing seat signs one row (ruling F2 carried out so, J828); the 16-digit
  digests (R-17) crossed as flagged, accepted in the same row.
* **`derived_graph.py` stays as it is**: its recorded sha256 is E09's evidence. A re-run under Pillow 13 spells each pattern
  `1:(…)->0` (no symmetry), which the older versions read the same way.
