export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-e-04/s8
bash $D/probe/run.sh /home/user/maps-architecture/plat $D/all-rev.txt $D/census-tree 1 > $D/census3.log 2>&1
touch $D/census3.done
