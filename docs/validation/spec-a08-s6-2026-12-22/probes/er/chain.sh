python3 probe/runtrio.py 99999999 > /home/user/maps-scratch/trio.log 2>&1; touch /home/user/maps-scratch/trio.done
python3 probe/runsweep.py > /home/user/maps-scratch/sweep.log 2>&1; touch /home/user/maps-scratch/sweep.done
python3 probe/run.py /home/user/maps-scratch/benchF fin 3 all > /home/user/maps-scratch/benchF.log 2>&1; touch /home/user/maps-scratch/benchF.done
