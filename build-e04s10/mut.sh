#!/usr/bin/env bash
S=/home/user/maps-scratch/waves/build-e04s10; X=/home/user/maps-scratch/waves/selfcheck-build-M0-e-04-fix-s10/plat; T=/home/user/maps-architecture/plat
echo $$ > /home/user/maps-scratch/waves/build-e04s10/mut.pid; mkdir -p $S/mut; cd $X || exit 1
for m in $(python3 $S/mut.py list); do
  [ -e $S/mut/$m.rc ] && continue
  python3 $S/mut.py $m || continue
  case $m in 3a*) f="packages/layout/test/districts/ribbon-towns.test.ts -t relief-3000";; *) f=packages/layout/test/districts/ribbon.test.ts;; esac
  corepack pnpm exec vitest run --maxWorkers=1 $f > $S/mut/$m.log 2>&1; r=$?
  python3 $S/mut.py restore
  for q in grow.ts s6.json stage.ts; do cmp -s $T/packages/layout/src/districts/$q $X/packages/layout/src/districts/$q || exit 3; done
  echo $r > $S/mut/$m.rc
done
touch $S/mut.done
