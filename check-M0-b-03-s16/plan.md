# check/M0-b-03-close-s16 - state for a successor seat
Confirm-only of LINE 1's open part: DONE (verdict draft: plat/docs/build/checks/M0-b-03-s16.md; mutant table in it; mut/*.rc, probe/*.rc).
After the chain: 1 read near.rc, scans.rc, related/c.*.rc + totals (JSON reports; expected near 54 files 499 tests, scans 34, related about 230 in 21 files);
a red outside the declared list: re-run alone, one worker, same seed. 2 fill every PENDING of the verdict (refused / commit figures from the
'plan-first ...' lines in near/*.log). 3 append notes-draft.md to checks/M0-b-03-notes.md. 4 CLEAN-ROOM row (next free L id; clean-room-draft.txt).
5 corepack pnpm scan. 6 landed records: check-M0-b-03-s16 --owns plat/docs/build/checks/M0-b-03-s16.md ; check-M0-b-03-notes --owns plat/docs/build/checks/M0-b-03-notes.md
(both --lane check/M0-b-03-close-s16 --wave flow-7). 7 landed:verify -- flow-7 --item M0-b-03 again (the notes file is also in build-M0-b-03-notes: later change is this seat's).
8 delete node_modules of waves/check-M0-b-03/m1 and m2 (literal paths). 9 LANDED line. 10 return pass / fail.
