export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-b-03
M=/home/user/maps-scratch/waves/check-M0-b-03/m2
T=/home/user/maps-architecture/plat
W=packages/layout/src/infill/plan/write.ts
cd /home/user/maps-scratch/waves/check-M0-b-03/m2
cp /home/user/maps-scratch/waves/check-M0-b-03/probe/zz-stage-probe.test.ts /home/user/maps-scratch/waves/check-M0-b-03/m2/packages/layout/test/infill/plan/zz-stage-probe.test.ts
python3 - <<'PY'
p='/home/user/maps-scratch/waves/check-M0-b-03/m2/packages/layout/src/infill/plan/write.ts'
s=open(p).read(); old="handOn(r, { widths, live }, sc);"; assert s.count(old)==1
open(p,'w').write(s.replace(old,"handOn(r, { widths, live: [] }, sc);"))
PY
corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/infill/plan/write.test.ts packages/layout/test/infill/plan/commit.test.ts packages/layout/test/infill/plan/groups.test.ts packages/layout/test/infill/plan/ladder.test.ts > /home/user/maps-scratch/waves/check-M0-b-03/re1/W3c.hand.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-b-03/re1/W3c.hand.rc
corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/infill/plan/zz-stage-probe.test.ts > /home/user/maps-scratch/waves/check-M0-b-03/re1/W3c.probe.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-b-03/re1/W3c.probe.rc
cp /home/user/maps-architecture/plat/packages/layout/src/infill/plan/write.ts /home/user/maps-scratch/waves/check-M0-b-03/m2/packages/layout/src/infill/plan/write.ts
corepack pnpm exec vitest run --maxWorkers=1 packages/layout/test/infill/plan/zz-stage-probe.test.ts > /home/user/maps-scratch/waves/check-M0-b-03/re1/base.probe.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-b-03/re1/base.probe.rc
rm -f /home/user/maps-scratch/waves/check-M0-b-03/m2/packages/layout/test/infill/plan/zz-stage-probe.test.ts
touch /home/user/maps-scratch/waves/check-M0-b-03/re1/done
