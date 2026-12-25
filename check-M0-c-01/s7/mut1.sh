#!/usr/bin/env bash
# mut1.sh <mirror name> <mutant id>…: each mutant applied in the mirror, the killing files run at one worker, restored; one rc per mutant.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-01/s7; m=$1; shift
cd $D/$m/plat || exit 2
for id in "$@"; do
  [ -f $D/mut/$id.rc ] && continue
  python3 $D/mutants.py restore $D/$m/plat > /dev/null
  if python3 $D/mutants.py apply $id $D/$m/plat > $D/mut/$id.log 2>&1; then
    PLAT_FUZZ_SEED=20261223 timeout 1500 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/mut/$id.json packages/layout/test/siting/shore.test.ts packages/layout/test/siting/decks.test.ts packages/layout/test/siting/one-selection.test.ts packages/layout/test/siting/picks.test.ts packages/layout/test/siting/gates.test.ts >> $D/mut/$id.log 2>&1
    echo $? > $D/mut/$id.rc
  else echo APPLY-FAILED > $D/mut/$id.rc; fi
  python3 $D/mutants.py restore $D/$m/plat > /dev/null
done
