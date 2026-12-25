echo $$ > /home/user/maps-scratch/waves/check-M0-c-04/extra.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04
# one process, after the census (the chain's part C) has given its core back
until [ -e $D/census-own.rc ]; do sleep 15; done
python3 $D/extra.py > $D/extra.log 2>&1; echo $? > $D/extra.rc
touch $D/extra.done
