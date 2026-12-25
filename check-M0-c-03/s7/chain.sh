echo $$ > /home/user/maps-scratch/waves/check-M0-c-03/s7/chain.pid
# check/M0-c-03-close-s7: the long runs, one after another (each a set of one-worker processes, as many as the budget prints)
D=/home/user/maps-scratch/waves/check-M0-c-03/s7
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/maps-architecture || exit 1
# the mutant sweep of m3 and the gates in the tree were started before the chain: wait for their done-files
until [ -e "$D/m3.mutdone" ] && [ -e "$D/gates/done" ]; do sleep 10; done
# 1. the census of the tree (decides: refusals 1 -> 1, the roads short of the edge, the record `outward`)
if [ ! -e "$D/census-tree.rc" ]; then W=$(python3 tools/test_budget.py); bash "$D/census.sh" "$D/m0" "$D/census-tree" "$W" > "$D/census-tree.log" 2>&1; echo $? > "$D/census-tree.rc"; fi
# 2. the four neighbour folders at 10 runs, S11's seed (decides: the 42 reds of the base, none new)
if [ ! -e "$D/neigh10.rc" ]; then W=$(python3 tools/test_budget.py); PLAT_FUZZ_RUNS=10 PLAT_FUZZ_SEED=326566654 bash tools/session/near.sh "$D/m0" "$D/neigh10" "$W" packages/layout/test/siting packages/layout/test/enceinte packages/layout/test/growth packages/layout/test/pipeline > "$D/neigh10.log" 2>&1; echo $? > "$D/neigh10.rc"; fi
# 3. the census of the base (the "before" of the roads' figures)
if [ ! -e "$D/census-base.rc" ]; then W=$(python3 tools/test_budget.py); bash "$D/census.sh" "$D/mb" "$D/census-base" "$W" > "$D/census-base.log" 2>&1; echo $? > "$D/census-base.rc"; fi
touch /home/user/maps-scratch/waves/check-M0-c-03/s7/chain.done
