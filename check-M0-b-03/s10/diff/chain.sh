echo $$ > /home/user/maps-scratch/waves/check-M0-b-03/s10/diff/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
export D=/home/user/maps-scratch/waves/check-M0-b-03/s10
df1() {
  [ -f $D/diff/$1.rc ] && return 0
  cd $D/mirror && PROBE_KIND=$2 PROBE_RIVER=$3 corepack pnpm exec vitest run --maxWorkers=1 --silent=false bench/test/plan-first/zz-probe-diff.test.ts > $D/diff/$1.log 2>&1
  echo $? > $D/diff/$1.rc
}
export -f df1
printf '%s\n' 'integrated-river integrated 1' 'fusion-river fusion 1' 'integrated integrated 0' 'fusion fusion 0' | xargs -P "$(python3 /home/user/maps-architecture/tools/test_budget.py)" -L1 bash -c 'df1 "$@"' _
touch $D/diff/chain.done
