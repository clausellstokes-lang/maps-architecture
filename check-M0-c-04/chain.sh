echo $$ > /home/user/maps-scratch/waves/check-M0-c-04/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04
# Re-entrant: every part skips what has its .rc / record. Budget on this machine: 3 (read before the start; NEAR holds it until near.done).
# Part C starts at once at one process (the budget printed 1 beside NEAR): the lines switched off one at a time, then the census.
( python3 $D/switch.py > $D/switch.log 2>&1; echo $? > $D/switch.rc
  bash $D/census.sh $D/probe/third.txt $D/census-third > $D/census-third.log 2>&1; echo $? > $D/census-third.rc
  bash $D/census.sh $D/probe/own.txt $D/census-own > $D/census-own.log 2>&1; echo $? > $D/census-own.rc ) &
# NEAR (its own near.sh, near.pid, near.rc; resumable) must be done before the two mutant mirrors take its cores; if it died with the container, it is run on here.
if [ ! -e $D/near.done ] && ! kill -0 "$(cat $D/near.pid 2>/dev/null)" 2>/dev/null; then bash $D/near.sh > $D/near.chain.log 2>&1; fi
until [ -e $D/near.done ]; do sleep 15; done
( MIRROR=$D/m1/plat/ python3 $D/mut.py 0 2 > $D/mut-0.log 2>&1; echo $? > $D/mut-0.rc ) &
( MIRROR=$D/m2/plat/ python3 $D/mut.py 1 2 > $D/mut-1.log 2>&1; echo $? > $D/mut-1.rc ) &
wait
touch /home/user/maps-scratch/waves/check-M0-c-04/chain.done
