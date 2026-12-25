## Hardening round S7, fix round S8 (lane `build/M0-a-08-fix-s8`, 2026-12-25)

The fix round on the one failing line of the closing check (`checks/M0-a-08-s7.md` §1a): the neck's count and its cap had no pin in the
B-FUZZ runner nor in arr-bands' judge. Choices row C-0661; CLEAN-ROOM row L-1192. **Tests only**: the tree differs from the one the check
passed in three test files, all by loan, and in this round's texts.

| line | outcome | pins |
|---|---|---|
| LINE 5 (a) (i), the runner | **pinned** | `runner/primitives.test.ts` 'a neck is noted once a case and oracle, by its oracle, and fails no case …': `buffer`, `tileRings` with a neck in each of its two rings, and `booleans` on the xor of necks.json with nothing planted. 'A RUN ONE NECK ABOVE THE CAP IS RED …': at 40 inputs (cap 1) and at 1 001 (cap 2), each oracle by itself. The assertion shown red is the one the run of every primitive makes (`necksWithinCap`) |
| LINE 5 (a) (ii), arr-bands | **pinned** | `arr-bands/harness.test.ts` 'arr-bands judge of a region: A NECK …': counted by its oracle and printed with its input; a run at the cap passes `verdict`, one above fails, at 10 cases (cap 1) and at 1 001 (cap 2), for either oracle |
| N-s7c-6, constructive.ts's clause | **pinned**; the clause stays | `runner/constructive.test.ts` 'oracle-agreement fails a drawn case whose face count is a neck …' |
| N-s7c-7, the ledger ids | **done** | C-0646 → C-0660, L-1172 → L-1190 in the round's rows, its notes section and its records. The closing checker's section above, its verdict file and its row L-1191 are its own text and still say C-0646 and L-1172: read C-0660 and L-1190 |

**The mutants**, in the lane's mirror (a `cp -a` copy, isolated; each file restored from the tree and compared; `--bail=1`,
PLAT_FUZZ_RUNS=300, seed 20261225; the control on the restored mirror 259 of 259), all 13 red:

| mutant | killed by |
|---|---|
| F14 (`judged`: the note gone) | primitives.test.ts 'a neck is noted once a case and oracle …' (`buffer`) |
| G03 (the `tileRings` primitive: its notes gone) | the same (`tileRings`) |
| G01 (`judgePieces`: the count + 0) | arr-bands harness.test.ts 'counted once a case with its oracle and printed with its input …' |
| G02 (`verdict`: the cap's assertion gone) | the same file, 'a run at the cap passes the verdict, one neck above it fails …' |
| F19 (constructive.ts: the clause gone) | constructive.test.ts 'oracle-agreement fails a drawn case whose face count is a neck …' |
| N1, the runner notes every neck under one engine; N2, `tileRings` notes a neck once a ring | primitives.test.ts 'a neck is noted once a case and oracle …' |
| N3, arr-bands' cap doubled; N4, one engine alone held to it | arr-bands harness.test.ts 'a run at the cap passes the verdict …' |
| N5, arr-bands counts every neck under one engine; N8, a neck not printed | the same file, 'counted once a case with its oracle …' |
| N6, `necksWithinCap` holds nothing; N7, it holds one engine alone | primitives.test.ts 'A RUN ONE NECK ABOVE THE CAP IS RED …' |

**The runs.** NEAR at full strength, seed 119833071, 24 of 24 files, 549 passed, 0 failed. The trio's 10 000 cases an operation at this new seed: no failure, no refusal of ours, no neck.
The scan tests (J812) at 1 000: 15 files, 314 passed. RELATED@1000 has no file to run over: no source file under packages/*/src or bench/src changed, no
file imports the three that did, and the check's run stands for the rest. The refusal census is the closing check's for the same
reason (never rising for the item's four). install --frozen-lockfile, lint with its probe-red check, build and scan: exit 0.

**For the session.**

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s8-1 | **The bench's fuzz-bar prints a run's necks and holds them to nothing.** `bench/src/fuzz-bar/index.ts` runs the same primitives at 10⁴ and more, prints `notes` and decides its bar on crashes, hangs, invalid outputs and bugs. LINE 5 (a) names the judge's callers, and this entry is none of them; its file is M0-k-04's. None of the runs of this item has met a neck there so far (0 in 10 000 an operation). | M0-k-04's next round adds `fuzzNeckCap` to the bar's decision, with a planted report above it | the session's ruling |
