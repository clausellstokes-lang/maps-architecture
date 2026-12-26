echo $$ > /home/user/maps-scratch/waves/build-e04s8/mut.pid
B=/home/user/maps-scratch/waves/selfcheck-build-M0-e-04-fix-s8
MIRROR=$B/plat/ python3 /home/user/maps-scratch/waves/build-e04s8/probe/mut.py 0 1 > /home/user/maps-scratch/waves/build-e04s8/mut.out 2>&1
touch /home/user/maps-scratch/waves/build-e04s8/mut.done
