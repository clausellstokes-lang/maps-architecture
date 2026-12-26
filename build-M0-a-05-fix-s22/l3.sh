echo $$ > /home/user/maps-scratch/waves/build-M0-a-05-fix-s22/l3.pid
cd /home/user/maps-scratch/waves/build-M0-a-05-fix-s22/l3/plat
for k in 0 1 2 3 4; do o=/home/user/maps-scratch/waves/build-M0-a-05-fix-s22/l3out/part$k; [ -f $o.rc ] && continue
L3_OUT=$o.txt L3_FROM=$((k*50000+1)) L3_TO=$((k*50000+50001)) corepack pnpm exec vitest run --maxWorkers=1 --project kernel packages/kernel/test/insert/step3-5/zzl3.test.ts > $o.log 2>&1; echo $? > $o.rc; done
touch /home/user/maps-scratch/waves/build-M0-a-05-fix-s22/l3.done
