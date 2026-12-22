while [ ! -e /home/user/maps-scratch/sweepF.done ]; do sleep 5; done
python3 probe/seam.py > /home/user/maps-scratch/seam.log 2>&1; touch /home/user/maps-scratch/seam.done
