#!/usr/bin/env bash
# census.sh <K> : B-FUZZ's refusal census (bfuzz.test.ts whole, FULL strength 10^4, PLAT_FUZZ_COUNTS + PLAT_FUZZ_CASELOG) at three
# seeds of the checker's on three sides: base = mb (the round's base, S21's finished tree), tree = m0 (the tree's copy), gateoff =
# mg (the tree with portRoute keeping nothing). One process a run at one worker, K at a time; a run with an .rc stays.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
export D=/home/user/maps-scratch/waves/check-M0-a-05/s22
run1() {
  local side=${1%%:*} seed=${1##*:} M
  case $side in base) M=$D/mb/plat;; tree) M=$D/m0/plat;; gateoff) M=$D/mg/plat;; esac
  [ -f "$D/census/$side-$seed.rc" ] && return 0
  : > "$D/census/$side-$seed.counts"; : > "$D/census/$side-$seed.cases"
  ( cd "$M" && PLAT_FUZZ_SEED=$seed PLAT_FUZZ_COUNTS="$D/census/$side-$seed.counts" PLAT_FUZZ_CASELOG="$D/census/$side-$seed.cases" timeout 3000 corepack pnpm exec vitest run --project kernel --maxWorkers=1 packages/kernel/test/insert/step3-5/bfuzz.test.ts > "$D/census/$side-$seed.log" 2>&1 )
  echo $? > "$D/census/$side-$seed.rc"
}
export -f run1
printf '%s\n' base:5150117 tree:5150117 gateoff:5150117 base:88120431 tree:88120431 gateoff:88120431 base:20261226 tree:20261226 gateoff:20261226 | xargs -P "${1:-3}" -I{} bash -c 'run1 {}'
python3 "$D/census/summary.py" > "$D/census/summary.txt"
