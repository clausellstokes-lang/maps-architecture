cd /home/user/maps-architecture/plat
grep -v '^bend' /home/user/maps-scratch/waves/s20-build/census-final/towns.txt | xargs -P 3 -n 6 corepack pnpm exec tsx --conditions=plat-source /home/user/maps-scratch/waves/s20-build/r2/bear.mts > /home/user/maps-scratch/waves/s20-build/r2/bear.log 2>&1
echo $? > /home/user/maps-scratch/waves/s20-build/r2/bear.rc
