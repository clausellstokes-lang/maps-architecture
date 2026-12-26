#!/usr/bin/env bash
# each mutant against ribbon.test.ts; the survivors against the whole folder
S=/home/user/maps-scratch/waves/build-e04s9; X=/home/user/maps-scratch/waves/selfcheck-build-M0-e-04-fix-s9/plat; T=/home/user/maps-architecture/plat
echo $$ > $S/mut.pid; mkdir -p $S/mut; cd $X || exit 1
for m in $(python3 $S/mut.py list); do
  [ -e $S/mut/$m.rc ] && continue
  python3 $S/mut.py $m || continue
  corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/districts/ribbon.test.ts > $S/mut/$m.log 2>&1; r=$?
  cp $T/packages/layout/src/districts/grow.ts $X/packages/layout/src/districts/grow.ts; cmp -s $T/packages/layout/src/districts/grow.ts $X/packages/layout/src/districts/grow.ts || exit 3
  echo $r > $S/mut/$m.rc
done
touch $S/mut.done
