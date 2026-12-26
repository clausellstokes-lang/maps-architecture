echo $$ > /home/user/maps-scratch/waves/check-M0-e-04/s8/census.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-e-04/s8
R=/home/user/maps-architecture
W=$(python3 $R/tools/test_budget.py)
[ -f $D/census-tree.rc ] || { bash $D/probe/run.sh $R/plat $D/all.txt $D/census-tree $W > $D/census-tree.log 2>&1; echo $? > $D/census-tree.rc; }
W=$(python3 $R/tools/test_budget.py)
[ -f $D/census-base.rc ] || { bash $D/probe/run.sh $D/base $D/base-list.txt $D/census-base $W > $D/census-base.log 2>&1; echo $? > $D/census-base.rc; }
touch $D/census.done
