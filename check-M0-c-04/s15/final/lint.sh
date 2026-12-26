export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd /home/user/maps-architecture/plat
corepack pnpm lint > /home/user/maps-scratch/waves/check-M0-c-04/s15/final/lint.log 2>&1; echo $? > /home/user/maps-scratch/waves/check-M0-c-04/s15/final/lint.rc
touch /home/user/maps-scratch/waves/check-M0-c-04/s15/final/lint.done
