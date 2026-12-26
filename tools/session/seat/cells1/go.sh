export PATH=/root/.local/bin:/opt/node24/bin:$PATH; O=/home/user/maps-scratch/cells1; cd /home/user/maps-architecture/plat; rm -f /home/user/maps-scratch/cells1/verify.rc /home/user/maps-scratch/cells1/scan.rc /home/user/maps-scratch/cells1/t.rc /home/user/maps-scratch/cells1/lint.rc
(corepack pnpm landed:verify -- flow-7 > $O/verify.log 2>&1; echo $? > $O/verify.rc) &
(corepack pnpm scan > $O/scan.log 2>&1; echo $? > $O/scan.rc) &
(corepack pnpm exec vitest run --maxWorkers=2 packages/tables/test > $O/t.log 2>&1; echo $? > $O/t.rc) &
(corepack pnpm lint > $O/lint.log 2>&1; echo $? > $O/lint.rc) &
wait; echo done > $O/all.done
