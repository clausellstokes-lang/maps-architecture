# The tools of M0's final runs (J852; runbook: docs/validation/m0-record-rehearsal-2026-12-22/runbook.md)

One driver runs a share of any final run in one container; one fold turns the pieces of all containers into the run's record, or refuses and says why.

| file | what it does | closes |
|---|---|---|
| `run.py` | `run.py <name> <commit> 3 <kind> part=i/n key=value ...`: a container's share, resumable, pushed to `wip/run-<name>` | G2, G4, G5, G8 |
| `fold.py` | `fold.py <kind> --tree <commit> --plat <worktree>/plat --out <folder> key=value ... <run branches or folders>` | G1 to G6, G8, G11 |
| `limits.py` | the seeds with a batch at or above a new limit, and the share of batches cut | G12 |
| `receipts.py` | the table of the nightly's and the milestone's jobs | D2 |
| `launch.py` | which container runs what in a step, the prompt of each, the fold commands | item 8 of the brief |
| `kinds.py` | the plan of every kind: the one list that the driver runs and the fold demands | |
| `piece.mts`, `fold.mts` | the calls into the tree's own bench (`foldReport`, `summaryOf`, `mergeSummary`, `buildReport` ...); no judgement is copied | |
| `lib.py`, `costs.json` | envelopes, trees, git; the cost of each job (it only balances the split) | |
| `legacy.py` | December's result files as pieces, for the proofs | |
| `run-child.md` | what a run child does | |
| `test_final.py` | the planted cases | |

## The kinds

| kind | run | a piece | arguments (whole run) |
|---|---|---|---|
| `fusion` | R1 | one seed, both runs | `seeds=1-1000` |
| `site` | R2 | one seed, both fixtures, both configurations, the raw stage times kept | `seeds=1-200` |
| `edge` | R3 | one fixture, 100 seeds | none (all fixtures, 1 000 seeds) |
| `fuzz` | R4 | one primitive, a slice of about 20 minutes | none (all primitives, 10^6) |
| `props` | R4c | one test file at one seed, 25 000 cases a property | `runs=25000 seeds=<forty fresh ones>` |
| `agree` | R4d | one agreement test file at one seed, 5 000 cases | `runs=5000 seeds=<104 fresh ones>` |
| `determinism` | R9 | one seed: the legs' cells, for seeds 1 to 20 the pair, for 1 and 2 the checks | `seeds=1-100 pairs=20 checks=2` |
| `suite` | R11 | up to twelve test files of one project; s3seeds and s5seeds by cell | none |
| `cmd` | R4b, R5 to R8, R14, R18 to R20 | one command, run alone | `jobs=<names>` (kinds.py, `COMMANDS`) |

`part=i/n` belongs to the driver alone: every container gets the same arguments and its own part, the fold gets them without a part and so knows what must be there.

## What a piece is

A folder with the job's files and `piece.json`: kind, id, order, commit, the hash of the commit's `plat/`, what was changed in the worktree, machine, times, exit, and the sha256 of every file. It is
written last. A job that ends without its product leaves no piece, is run once more, and is named in an `INCOMPLETE` line; the same command takes the run up again. A fresh container takes the pieces
from the branch. A name whose branch holds another run (December's too) is refused and never overwritten.

## What a fold refuses (exit 2, nothing written, each named)

A piece missing; a piece twice; a piece of another tree, of a changed tree, or of another order; a file changed after sealing; a piece that contradicts itself: counts against lists, a report against its
tests, an exit against its report, a verdict against its own cells. The folding worktree must stand clean on the pieces' tree. Exit 1 is a whole run with a red in it, each named, a number not reached
among them (10^6 a primitive, 10^6 a property file, 10^5 cases without attraction an operation). Exit 0 is whole and green. `--write` puts the summary into the worktree; a red one only with
`--write-red`; a test-size run or fewer than 100 determinism seeds never.

What it cannot see: a piece whose envelope AND contents were forged to agree. The stamps protect against mistakes, not against intent.

## The stamp (G11)

M0-c-06.json and M0-d-09.json gain one key, `stamp` (tool, tree, plat hash, pieces, runs, machines, re-run seeds). M0-e-06.json has its anchor. M0-x-06.json gets none, because its test
(edge/control.test.ts) holds the file equal to its own merge; its tree stands in the section the fold prints for session-runs.md. The commands' own summaries (M0-k-04, M0-b-04, M0-a-12, M0-x-05) are stamped the same way: by the section.

## D3 (b): one full pass, and the few runs a new table touches

1. `limits.py fusion --old T1 --new T2 --out fusion.json seeds=1-1000 <branches>`, the same for site. Exit 2 when T2 changes more than workLimits.json, tests and documents, or when a record is silent
   about work the table limits.
2. `run.py <name> T2 3 fusion seeds=<the list>`.
3. `fold.py fusion --tree T1 --rerun fusion.json --plat <worktree of T2>/plat ... <old and new branches>`: the listed seeds must come from T2, all others from T1.

The harness's records do not hold the work of S8's district batches, although their limit comes from the table. `run.py` notes it beside the record, through the harness's own `plant` hook, and changes no
record. So a pass made with longrun.sh cannot use D3 (b): limits.py calls it blind.

## The receipts (a contract with M0-t-00 S3)

`receipts.py --plat <worktree of T1>/plat --out <folder> --write <the folds' output folders>` writes the nightly's and the milestone's sections of M0-f-02b.json as lists of PIECES: the form stands in the
script's header, word for word M0-t-00 S3's. It takes one tree only, so it is run on the folds of the full pass on T1, before D3 (b) mixes trees. `receipts.md` is the readable table, a row a job and container.

- **After the fold nobody runs `cli.ts receipt` or `cli.ts summary` for these two tiers without `--summary <another file>`:** both replace a section without looking (bench/src/tier-jobs/cli.ts,
  `writeSection`). The fold writes last.
- The seconds are those of pieces run one seed or one slice a process, so each carries its own start (2 to 4 s); three run side by side on four cores, a single command alone.
- The tier's own units that R4b, R5 and R7 do not match (`constructive-set`, `bentcut-nightly`, `bentcut-fcut`, `ladder-units`) run apart, as single commands of step 1.

## Calibrate: how far the medians moved

The median of five runs before and after a run, ms, all in one container (23 to 24 when nothing else ran):
23.6 to 24.0, 23.6 to 24.1, 24.0 to 22.9, 23.2 to 24.0, 23.3 to 22.8, 21.3 to 22.7, 21.4 to 23.7 (quiet: at most 11 %, mostly under 5 %); 28.2 to 25.1, 28.3 to 23.5, 33.7 to 24.5, 34.9 to 23.5, 23.4 to 32.8 (another
job of mine was running beside it: up to 40 %). So a drift over 5 % is common and says that the machine was shared, not that a result is wrong. It is listed, never refused (the parent, 23:26Z).

## Measured, and guessed

Runbook section 5a holds the numbers. `costs.json` rests on: three towns, twelve sites, three determinism seeds, one seed of each property and agreement file, 2 000 inputs a primitive, December's edge run, one whole suite (each file's own time). Guesses: the
commands `fuzz-bar-whole`, `constructive-set`, `bentcut*`, `ladder-*`, `lint`, `build`, `landed-verify`, and every sum. A wrong cost makes a part long; it never makes a result wrong.
The costs also cut the suite into its pieces: a run and its fold must use the same `costs.json`, so do not change it between the two; the fold would refuse, naming pieces.
