echo $$ > /home/user/maps-scratch/waves/build-M0-c-02-fix-s8/D/chain.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/build-M0-c-02-fix-s8/D
rm -f $D/chain.done
bash $D/../sweep.sh > $D/sweep.log 2>&1 &
SW=$!
python3 $D/jobs.py > $D/jobs.log 2>&1; echo $? > $D/jobs.rc
wait $SW; echo $? > $D/sweep.rc
touch $D/chain.done
