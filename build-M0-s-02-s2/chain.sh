echo $$ > /home/user/maps-scratch/waves/build-M0-s-02-s2/chain.pid
python3 /home/user/maps-scratch/waves/build-M0-s-02-s2/others.py > /home/user/maps-scratch/waves/build-M0-s-02-s2/others.log 2>&1; echo $? > /home/user/maps-scratch/waves/build-M0-s-02-s2/others.rc
python3 /home/user/maps-scratch/waves/build-M0-s-02-s2/again.py > /home/user/maps-scratch/waves/build-M0-s-02-s2/again.log 2>&1; echo $? > /home/user/maps-scratch/waves/build-M0-s-02-s2/again.rc
touch /home/user/maps-scratch/waves/build-M0-s-02-s2/chain.done
