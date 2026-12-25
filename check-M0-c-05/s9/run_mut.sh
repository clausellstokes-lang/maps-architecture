#!/usr/bin/env bash
# run_mut.sh <mirror name: M1|M2|M3|T> <mutant id ...>: each mutant applied to the mirror, its tests run at one worker, the file restored.
# 'control' as an id runs every selection on the mirror as it stands. One log, JSON report and exit code a (mutant, selection).
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-05/s9
MIR=$1; shift
P=$D/$MIR/plat
S=packages/layout/test/growth/s5cd
HANDFILTER='^(?!.*(flat CITY|the trim on the runs the closing check met)).*$'
export PLAT_FUZZ_SEED=20261225
sel() { # <id> <selection>
  local id=$1 s=$2 out=$D/m/$1.$2
  [ -f "$out.rc" ] && return 0
  cd "$P" || exit 2
  case $s in
    hand)   corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="$out.json" $S/ends.test.ts $S/edge.test.ts $S/legality.test.ts $S/trim.test.ts -t "$HANDFILTER" > "$out.log" 2>&1 ;;
    towns)  corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="$out.json" $S/edge.test.ts -t 'the towns whose streets went out' > "$out.log" 2>&1 ;;
    rim31)  corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="$out.json" $S/rim.test.ts -t 'seed 31' > "$out.log" 2>&1 ;;
    bar1)   corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="$out.json" packages/testkit/test/layout/growth-s5cd/bar-1.test.ts > "$out.log" 2>&1 ;;
    city)   corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="$out.json" $S/city.test.ts > "$out.log" 2>&1 ;;
    derive) corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile="$out.json" bench/test/fusion/derive.test.ts > "$out.log" 2>&1 ;;
  esac
  echo $? > "$out.rc"
}
for id in "$@"; do
  if [ "$id" = control ]; then
    for s in hand towns rim31 bar1 city derive; do sel control $s; done
    continue
  fi
  sels=$(python3 $D/mutants.py list | awk -F'\t' -v i="$id" '$1==i{print $2}' | sed 's/ends edge legality trim prune/hand/; s/\btrim\b/hand/')
  python3 $D/mutants.py apply "$id" "$P" || { echo "apply failed $id" >> $D/m/errors; continue; }
  for s in $sels; do sel "$id" "$s"; done
  python3 $D/mutants.py restore "$id" "$P"
done
