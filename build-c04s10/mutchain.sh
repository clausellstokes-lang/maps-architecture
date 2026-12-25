echo $$ > /home/user/maps-scratch/waves/build-c04s10/mut.pid
until [ -e /home/user/maps-scratch/waves/build-c04s10/census-after/done ]; do sleep 5; done
MIRROR=/home/user/maps-scratch/waves/selfcheck-build-M0-c-04-fix-s10/plat/ python3 /home/user/maps-scratch/waves/build-c04s10/probe/mut.py 0 3 > /home/user/maps-scratch/waves/build-c04s10/mut-0.out 2>&1 &
MIRROR=/home/user/maps-scratch/waves/selfcheck-build-M0-c-04-fix-s10/2/plat/ python3 /home/user/maps-scratch/waves/build-c04s10/probe/mut.py 1 3 > /home/user/maps-scratch/waves/build-c04s10/mut-1.out 2>&1 &
MIRROR=/home/user/maps-scratch/waves/selfcheck-build-M0-c-04-fix-s10/3/plat/ python3 /home/user/maps-scratch/waves/build-c04s10/probe/mut.py 2 3 > /home/user/maps-scratch/waves/build-c04s10/mut-2.out 2>&1 &
wait
touch /home/user/maps-scratch/waves/build-c04s10/mut.done
