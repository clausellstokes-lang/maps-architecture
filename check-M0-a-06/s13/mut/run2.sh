#!/bin/bash
# run2.sh <mirror dir> <mutant id>… : the survivors of the pins against (2) NEAR at FULL strength (the whole tx folder, PLAT_FUZZ_RUNS
# unset) and (3) a RELATED subset at 1000 (the warp, invariants, faces and insert/step3-5 folders); one worker; restored and checked after.
D=/home/user/maps-scratch/waves/check-M0-a-06/s13
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
M=$1; shift
mkdir -p $D/mut/nearfull $D/mut/rel
cd "$M" || exit 9
for id in "$@"; do
  cp $D/mut/$id.relevel.ts packages/kernel/src/tx/relevel.ts
  if [ ! -f $D/mut/nearfull/$id.rc ]; then
    PLAT_FUZZ_SEED=7702513 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/mut/nearfull/$id.json packages/kernel/test/tx > $D/mut/nearfull/$id.log 2>&1
    echo $? > $D/mut/nearfull/$id.rc
  fi
  if [ ! -f $D/mut/rel/$id.rc ]; then
    PLAT_FUZZ_RUNS=1000 PLAT_FUZZ_SEED=7702513 corepack pnpm exec vitest run --maxWorkers=1 --reporter=default --reporter=json --outputFile=$D/mut/rel/$id.json packages/kernel/test/warp packages/kernel/test/invariants packages/kernel/test/faces packages/kernel/test/insert/step3-5 > $D/mut/rel/$id.log 2>&1
    echo $? > $D/mut/rel/$id.rc
  fi
  cp $D/m0/plat/packages/kernel/src/tx/relevel.ts packages/kernel/src/tx/relevel.ts
done
cmp -s $D/m0/plat/packages/kernel/src/tx/relevel.ts packages/kernel/src/tx/relevel.ts && echo "$M restored" >> $D/mut/nearfull/restored.log
touch $D/mut/nearfull/done.$(basename "$M")
