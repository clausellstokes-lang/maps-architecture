cd /home/user/maps-scratch/waves/M0-c-03-s6/mut
python3 run.py a > slot-a.log 2>&1 &
( [ -f BASE.rc ] || bash base.sh > base.log 2>&1; python3 run.py b > slot-b.log 2>&1 ) &
wait
touch chain.done
