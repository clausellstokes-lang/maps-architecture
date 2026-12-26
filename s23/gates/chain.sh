echo $$ > /home/user/maps-scratch/waves/s23/gates/chain.pid
python3 /home/user/maps-scratch/waves/s23/gates/run.py > /home/user/maps-scratch/waves/s23/gates/run.log 2>&1; echo $? > /home/user/maps-scratch/waves/s23/gates/run.rc
touch /home/user/maps-scratch/waves/s23/gates/chain.done
