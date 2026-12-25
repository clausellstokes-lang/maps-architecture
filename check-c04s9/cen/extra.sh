cd /home/user/maps-scratch/waves/check-c04s9/cen
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
bash run.sh mut-o35 3 list-O > extra-o35.log 2>&1; echo $? > extra-o35.rc
bash run.sh xtree 3 list-X > extra-x.log 2>&1; echo $? > extra-x.rc
bash run.sh mut-stands 3 list-R > extra-stands.log 2>&1; echo $? > extra-stands.rc
touch /home/user/maps-scratch/waves/check-c04s9/cen/extra.done
