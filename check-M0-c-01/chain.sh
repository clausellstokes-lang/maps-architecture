echo $$ > /home/user/maps-scratch/waves/check-M0-c-01/chain.pid
# check/M0-c-01-close-s9's chain: every part its own log and exit code; a part with its .rc is not run again.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-01
B=/home/user/maps-architecture/tools/test_budget.py
step() { # step <name> <command...>
  [ -f "$D/$1.rc" ] && return 0
  local n=$1; shift
  "$@" > "$D/$n.log" 2>&1; echo $? > "$D/$n.rc"
}
# 1: the mutants, two at a time (one a mirror, one worker each), and beside them the light census jobs in one process
step mut-m1 python3 $D/mut.py $D/m1 A01 A03 A05 A07 A09 A11 A13 A15 A17 A19 B02 B04 C01 C03 C05 C07 C09 D01 D03 D05 D07  &
step mut-m2 python3 $D/mut.py $D/m2 A02 A04 A06 A08 A10 A12 A14 A16 A18 B01 B03 B05 C02 C04 C06 C08 C10 D02 D04 D06 D08  &
step census-A bash $D/census.sh $D/census/jobsA 1 &
wait
# 2: the census towns through S5, as many processes as the budget prints
W=$(python3 $B); step census-B bash $D/census.sh $D/census/jobsB "$W"
# 3: the scan tests (J812) at 1000 runs, in the tree
cd /home/user/maps-architecture/plat
W=$(python3 $B); PLAT_FUZZ_RUNS=1000 step scan-tests corepack pnpm exec vitest run --maxWorkers=$W packages/layout/test/siting/one-selection.test.ts packages/layout/test/siting/selection.test.ts
# 4: the four neighbour folders once at 10 runs, in the tree
cd /home/user/maps-architecture
W=$(python3 $B); PLAT_FUZZ_RUNS=10 step near10 bash /home/user/maps-architecture/tools/session/near.sh /home/user/maps-architecture/plat $D/near10 "$W" packages/layout/test/enceinte packages/layout/test/backbone packages/layout/test/growth packages/layout/test/pipeline
touch /home/user/maps-scratch/waves/check-M0-c-01/chain.done
