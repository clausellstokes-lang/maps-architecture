echo $$ > /home/user/maps-scratch/waves/check-M0-a-05/s18/D/chain.pid
cd /home/user/maps-scratch/waves/check-M0-a-05/s18/tree/plat
python3 /home/user/maps-scratch/waves/check-M0-a-05/s18/D/runner.py >> /home/user/maps-scratch/waves/check-M0-a-05/s18/D/runner.out 2>&1
touch /home/user/maps-scratch/waves/check-M0-a-05/s18/D/chain.done
