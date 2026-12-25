echo $$ > /home/user/maps-scratch/waves/build-M0-a-05-fix-s18/chain/chain.pid
cd /home/user/maps-scratch/waves/build-M0-a-05-fix-s18/chain
python3 run.py >> run.log 2>&1
touch /home/user/maps-scratch/waves/build-M0-a-05-fix-s18/chain/chain.done
