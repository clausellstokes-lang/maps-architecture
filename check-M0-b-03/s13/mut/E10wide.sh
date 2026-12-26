export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-b-03/s13
python3 - <<'PY'
p='/home/user/maps-scratch/waves/check-M0-b-03/s13/m1/packages/layout/src/fields/pass1.py'
PY
python3 -c "
p='$D/m1/packages/layout/src/fields/pass1.ts'
s=open(p).read(); old='    if (f.bands.order === undefined) continue;\n'; assert s.count(old)==1
open(p,'w').write(s.replace(old,'    if (f.bands.order === undefined || f.bands.order !== undefined) continue;\n'))"
cd $D/m1
corepack pnpm exec vitest run --maxWorkers=1 bench/test/site/compose.test.ts packages/layout/test/pipeline/base packages/testkit/test/ladders/chain.test.ts > $D/mut/E10.wide.log 2>&1; echo $? > $D/mut/E10.wide.rc
cp /home/user/maps-architecture/plat/packages/layout/src/fields/pass1.ts $D/m1/packages/layout/src/fields/pass1.ts
cmp /home/user/maps-architecture/plat/packages/layout/src/fields/pass1.ts $D/m1/packages/layout/src/fields/pass1.ts && echo restored >> $D/mut/E10.wide.log
touch $D/mut/E10.wide.done
