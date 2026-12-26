cd /home/user/maps-architecture/plat
( ROOT=/home/user/maps-scratch/waves/selfcheck-build-M0-c-01-fix-s20/plat node_modules/.bin/tsx --conditions=plat-source /home/user/maps-scratch/waves/build-M0-c-01-fix-s20/probe/oblique.mts > /home/user/maps-scratch/waves/build-M0-c-01-fix-s20/ob-before.txt 2>&1 ) &
ROOT=/home/user/maps-architecture/plat node_modules/.bin/tsx --conditions=plat-source /home/user/maps-scratch/waves/build-M0-c-01-fix-s20/probe/oblique.mts > /home/user/maps-scratch/waves/build-M0-c-01-fix-s20/ob-after.txt 2>&1
wait
touch /home/user/maps-scratch/waves/build-M0-c-01-fix-s20/ob.done
