while pgrep -f "probe/par.py" >/dev/null; do sleep 3; done; touch /home/user/maps-scratch/finR.done
REORDER=8 python3 probe/run.py /home/user/maps-scratch/benchR fin 3 all > /home/user/maps-scratch/benchR.log 2>&1; touch /home/user/maps-scratch/benchR.done
python3 probe/seam.py > /home/user/maps-scratch/seam.log 2>&1; touch /home/user/maps-scratch/seam.done
