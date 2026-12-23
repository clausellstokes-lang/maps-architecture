#!/usr/bin/env bash
# chain.sh : resumable; near.sh skips every job that has its .rc
set -u
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
W=/home/user/maps-scratch/waves/gi-runs; T=/home/user/maps-scratch/run-tree/plat; B=/home/user/maps-scratch/run-base/plat
exec 9> $W/lock; flock -n 9 || exit 0
P="packages/kernel/test packages/layout/test packages/site/test packages/testkit/test packages/model/test bench/test/fusion bench/test/determinism"
step() { echo "$(date -u +%FT%H:%MZ) $1" >> $W/steps.log; }
export PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=20261223
step "tree"; bash $W/near.sh $T $W/tree 3 $P > $W/tree-summary.txt 2>&1; python3 $W/named.py
step "base"; bash $W/near.sh $B $W/base 3 $P > $W/base-summary.txt 2>&1; python3 $W/named.py
grep -E '^packages/|^bench/' $W/named.txt | sort -u > $W/again.list
if [ -s $W/again.list ]; then step "tree again, one process"; bash $W/near.sh $T $W/tree-again 1 $(cat $W/again.list) > $W/tree-again-summary.txt 2>&1; python3 $W/named.py; fi
step "kernel at 1000"; PLAT_FUZZ_RUNS=1000 bash $W/near.sh $T $W/kernel-1000 3 packages/kernel/test > $W/kernel-1000-summary.txt 2>&1
step "done"; touch $W/chain.done
