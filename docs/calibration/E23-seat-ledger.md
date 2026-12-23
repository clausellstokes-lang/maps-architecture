# E23 — W-19: the seat ledger's exit check

Lane `m1/W-19-exit` (Opus 5.6, research-side), 2026-12-22. The pre-audit was E18. This record is the check itself, run
after the crossing. The numbers are in `results/W-19.json`.

**Outcome: 0 missing rows.** Four M-1 seats wrote or checked something under `plat/`, this one included. Each has a dated
row in section 2 of `plat/CLEAN-ROOM.md`, and its own landed record claims that row.

## 1 The rule tested

The ledger's own words: a row for every seat that "writes or checks anything in `plat/`" (ruling F3 of J823). A seat that
only reads `plat/` owes none. The row's date may be no later than the seat's LANDED line.

## 2 The seats

| seat | side | what it did under `plat/` | row | row claimed by its landed record at (UTC) | LANDED line |
|---|---|---|---|---|---|
| `m1/W-20-place` | research | placed the thirteen crossing files; entered G-0001 | L-0874 | 16:54:39 | 16:55 |
| `m1/W-18-check` | implementer | read the ten digest files; entered D-0001 and ten CrossingRecords | L-0875 | 16:58:24 | 16:58 |
| `m1/W-20-check` | implementer | checked the three numbers-only files; one in-file entry and three CrossingRecords | L-0876 | 17:02:52 | 17:02 |
| `m1/W-19-exit` | research | this check; its row and landed record only | L-0877 | see `results/W-19.json` | after this record |

The ledger's date is a day, so the date alone cannot order a row against a LANDED line of the same day. The landed record
can: it lists the row's id and is written before the LANDED line.

**Why three seats and not five.** E18 and ruling F2 expected five rows, one per crossing role. One placing seat took the
baseline, deny-list and digest roles together, so it signs one row. The lane brief gives this as the session's ruling. J823's
text still says five, so the ledger of decisions should say it too.

## 3 How the seats were found

* **By lane key.** 117 keys serve M-1: E18's 107, six later `filler/` keys of 2026-10-05, and today's four. Only today's
  four have a landed record under `plat/`. No line of the other 113 names a write there.
* **By file time.** Before this seat's row, the files under `plat/` changed since the checkout (16:46) were the thirteen
  crossing files, `CLEAN-ROOM.md`, `crossings.json` and the three landed records. All are attributed above.

One limit: file times cover today only. For October the evidence is E18's reading of the lane lines.

## 4 The report, the generation record and the CrossingRecords

* **Section 3:** one report, D-0001, by `m1/W-18-check`. It names all ten digest files with the hashes they have now.
* **Section 4:** one record, G-0001, by `m1/W-20-place`. Its sha256 equals `denylist.json`'s.
* **CrossingRecords:** thirteen, one per crossing file and none besides. Each names a file that exists and has that sha256.
  Each `checkerSeat` is a real section 2 row, and that seat's landed record claims the CrossingRecord.
* `corepack pnpm landed:verify -- flow-7 --item <id>` exits 0 for all four landed records. The check over the whole wave is
  the session's, at the close, and was not run.

## 5 Controls

Six faults were planted in memory and each was named: a section 2 row removed, a row dated a day late, a changed sha256, a
missing CrossingRecord, the section 3 report removed, the section 4 record removed.

## 6 Notes

* **The digest writer** (`m1/W-17-draft`) wrote only outside `plat/`, so it owes no row. Its reading list is
  `docs/digest-candidate/READING-LOG.md`.
* **A slip of this seat.** The research scanner prints what it matches. The re-run of the planted-leak control therefore
  put listed tokens on this seat's screen and into two scratch files outside `plat/`. The files were cut to counts at once.
  Row L-0877 says so. This seat is research-side and builds nothing in `plat/`.
* **Outside this check:** the session's own hand-off lanes (E18, section 5) are not M-1 seats.

## 7 After the check (appended by lane `m1/crossing-repair`, 2026-12-22)

* **Two rows renumbered** by the id rule (C-0104), because the main tree had given the same ids to the M0-t-00 round: L-0864
  is now L-0874 and L-0865 is now L-0875. The table above, the ten `checkerSeat` pointers and `results/` follow. Row L-0877
  is signed text and keeps the old ids. Row L-0878 is untouched too.
* **Two landed records written again** for the new ids, at 17:26 UTC: `m1-W-20-place` and `m1-W-18-check`. The times in the
  table are those of the first records, which are the evidence for the order.
* **Section 4 no longer holds for two files.** `01-ng-sigma-frame.md` and `baselines.json` were corrected, so their
  CrossingRecords name earlier bytes until the countersigning seats sign again.
* The verifier and this seat came after the check: L-0878 and L-0879.
* **The ids are not final.** At 17:28 UTC, during this repair, the main tree also took L-0866 to L-0868 (the M0-a-11 round),
  which are here `m1/W-20-check`, `m1/W-19-exit` and `m1/crossing-verify`. More landings are queued there, so the remaining
  renumbering belongs to the moment the trees join: `/home/user/maps-scratch/m1c/repair/renumber_m1.py`, tried in a copy.

## 8 At the join (appended by the managing session, 2026-12-22)

* **Final ids:** L-0866 is now L-0876 (`m1/W-20-check`), L-0867 is L-0877 (`m1/W-19-exit`), L-0868 is L-0878 (`m1/crossing-verify`), L-0869 is L-0874 (`m1/W-20-place`), L-0870 is L-0875 (`m1/W-18-check`), L-0871 is L-0879 (`m1/crossing-repair`). Two rows kept theirs: L-0872
  (`m1/crossing-verify-2`) and L-0873 (`m1/recheck-1`). Section 2's table and the `checkerSeat` pointers follow.
* **Section 4 holds again for all thirteen files:** `m1/recheck-1` (implementer-side, none of the earlier seats) read the two
  corrected files, entered D-0002 for entry 01 and signed two CrossingRecords for the new bytes. Its row is dated 2026-12-22, its
  LANDED line is 17:56 UTC. That makes eight M-1 seats with a write or a check under `plat/`, each with its row: 0 missing.
