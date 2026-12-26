echo $$ > /home/user/maps-scratch/waves/check-M0-e-04/s8/chain2.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-e-04/s8
R=/home/user/maps-architecture
until [ -e $D/census.done ]; do sleep 10; done
W=$(python3 $R/tools/test_budget.py)
[ -f $D/again-tree.rc ] || { bash $D/probe/run2.sh $R/plat $D/again-list.txt $D/again-tree $W > $D/again-tree.log 2>&1; echo $? > $D/again-tree.rc; }
touch $D/chain2.done
