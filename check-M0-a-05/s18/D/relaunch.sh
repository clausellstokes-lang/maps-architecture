#!/bin/bash
# After a container restart (every process dead): remove the mutant slots' stale locks and start the chain again — finished
# jobs (logs/<name>.rc) are skipped, an unfinished one runs again from its start. Usage: bash /home/user/maps-scratch/waves/check-M0-a-05/s18/D/relaunch.sh ; then check
# /home/user/maps-scratch/waves/check-M0-a-05/s18/D/chain.pid is alive after thirty seconds.
if [ -f /home/user/maps-scratch/waves/check-M0-a-05/s18/D/chain.pid ] && kill -0 "$(cat /home/user/maps-scratch/waves/check-M0-a-05/s18/D/chain.pid)" 2>/dev/null; then echo "the chain is alive (pid $(cat /home/user/maps-scratch/waves/check-M0-a-05/s18/D/chain.pid)): nothing started"; exit 0; fi
rmdir /home/user/maps-scratch/waves/check-M0-a-05/s18/m0.lock /home/user/maps-scratch/waves/check-M0-a-05/s18/m1.lock /home/user/maps-scratch/waves/check-M0-a-05/s18/m2.lock 2>/dev/null
cd /home/user/maps-scratch/waves/check-M0-a-05/s18/tree/plat
setsid nohup bash /home/user/maps-scratch/waves/check-M0-a-05/s18/D/chain.sh >> /home/user/maps-scratch/waves/check-M0-a-05/s18/D/chain.log 2>&1 < /dev/null &
echo started
