# Resume: the fault sheet of whole towns (child HQ)

Paused, goes on in a fresh session. Branch: wip/child-fault-sheet (this one). Order: `docs/validation/whole-towns-2026-12-26/brief.md`. Nothing under plat/ is changed in the repository.

## Where it stands
- Three runs are laid WHOLE, 300 of 300 towns each (list: `tools/session/towns/towns300.txt`); nothing is left to lay:
  260b53dd (S1 to S6), 5c2905ac4 (S1 to S8), 7883faf4 = wip/whole-ahead-4 (S1 to S8). No town without a map in any.
- Reports, both done: `docs/validation/whole-towns-2026-12-26/README.md` (all kinds of fault, classes, seven questions for a ruling) and `whole-4/README.md` there (7883faf4 against 5c2905ac4).
- The small rows: `whole-4/rows-5c2905ac/` and `whole-4/rows-7883faf4/`, one JSON a town. The raw lines (0.6 GB a run) are NOT kept. Pictures and crops need them; lay the towns wanted again.

## Lay towns again, or a new tree
Node 24.12.0; python3 with shapely, numpy, Pillow. R = the clone, W = a worktree, S = a scratch folder.
```
git -C R worktree add --detach W <commit>
cd W/plat && corepack pnpm install --offline --frozen-lockfile && corepack pnpm build
mkdir -p W/plat/bench/fr && cp R/tools/session/towns/town.mts R/tools/session/seat/cmp.ts W/plat/bench/fr/
bash R/tools/session/towns/lay.sh W S/raw 3 R/tools/session/towns/towns300.txt full
```
Resumable: a town whose line stands is not laid again. 45 to 70 minutes with three processes; run it as a background task with a timeout. For single towns give a list of your own, a line each such as `relief-3000 11` or `river 7 30:6`.
The two S8 runs used a copy of town.mts without the fields land, eLo and eHi; measure 11a reads either form (the same pieces on six towns laid both ways).

## Compare
```
cd R/tools/session/towns
python3 sheet.py S/raw S/rows --jobs 4 > S/table.md
python3 sheet.py --compare R/docs/validation/whole-towns-2026-12-26/whole-4/rows-7883faf4 S/rows
python3 sheet.py --town relief-3000-11 S/rows
```
The rows carry a hash of the measures' code; --compare warns when two runs were measured with different code. Do not change measures.py or geom.py before the comparison below.
Gates whose roads meet again outside: `whole-4/gate-pairs.py` (paths stand in the file; it needs raw lines). Pictures: `draw.py`, see its head.

## What the comparison has shown
7883faf4 against 5c2905ac4: main roads side by side 82.9 to 7.3 km, shared stretches 13 to 0, gates missing 93 to 55, parts without a road 40 to 23. Worse, in single towns: a new twin road at relief-3000 11 (-551,1065); a ring without streets at relief-3000 6 (-608,-273); big blocks at relief-60 15; bare land at flat 8. New, without a measure: two gates of one wall whose roads meet again outside, 16 to 48 pairs, mostly on the 3 000 m hills. Causes are likely ones, none was proved by taking a round out.

## Still to do
1. The three-way comparison. The run on wip/whole-ahead-5 @ dfe839b3c (child HY) goes to wip/run-whole-5, folder `docs/validation/whole-towns-2026-12-26/whole-5/`. When its rows stand: compare them with `rows-7883faf4` and `rows-5c2905ac`; say what each step cures and brings; NAME the towns that gain a fault on whole-ahead-5 alone, with places. New in it: M0-c-01 S21, M0-c-02 S20, M0-c-03 S12, M0-e-04 S9, M0-e-02 S7.
2. The last repeat of the 300 towns, on the tree the managing session names: same table, two columns.
3. The seven questions in section 5 of the report wait for a ruling.
