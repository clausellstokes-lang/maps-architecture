# 300 whole towns: paused, goes on in a fresh session

Laid: 170 of 300 (towns-laid.txt; rows in w5-out/). Left: 130 (towns-rest.txt). Failures: none (failures.txt).
Tree: dfe839b3c87ecb0b839d036e46f034b6ac87b786 (wip/whole-ahead-5). The raw lines are not kept; the rows are.

Setup: Node 24.12.0 (step 1 of tools/session/gates/run-child.md), python shapely, then with
R = a clone of claude/youthful-rubin-nvkvm0, W = a worktree of the tree above, this folder = $D:

    export PATH=/root/.local/bin:/opt/node24/bin:$PATH
    (cd $W/plat && corepack pnpm install --frozen-lockfile)
    mkdir -p $W/plat/bench/fr && cp $R/tools/session/towns/town.mts $R/tools/session/seat/cmp.ts $W/plat/bench/fr/

Lay the rest (resumable; with 4 processes the first 170 took 1 020 s):

    bash $R/tools/session/towns/lay.sh $W /home/user/maps-scratch/w5 4 $D/towns-rest.txt full

Table over all rows (the sheet measures the new raw lines into w5-out, then the table reads every row there):

    python3 $R/tools/session/towns/sheet.py /home/user/maps-scratch/w5 $D/w5-out --jobs 4 > /dev/null
    python3 -c "import sys; sys.path.insert(0,'$R/tools/session/towns'); import sheet; sheet.table(sheet.load('$D/w5-out'))" > $D/w5-table.md

w5-table.md here is over the 170 laid. compare-with-5c2905ac4.md pairs them with the same towns of the run to S8 on 5c2905ac4
(rows: wip/child-fault-sheet-runs, fault-sheet/rowsB).
