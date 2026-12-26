echo $$ > /home/user/maps-scratch/waves/build-e04s8/census.pid
D=/home/user/maps-scratch/waves/build-e04s8
bash $D/probe/run.sh $D/tree-plat $D/all.txt $D/census-tree 3 > $D/census-tree.log 2>&1; echo $? > $D/census-tree.rc
bash $D/probe/run.sh $D/base-plat $D/all.txt $D/census-base 3 > $D/census-base.log 2>&1; echo $? > $D/census-base.rc
bash $D/probe/run305.sh $D/tree-plat $D/q305.txt $D/q305-tree 3 > $D/q305-tree.log 2>&1
bash $D/probe/run305.sh $D/base-plat $D/q305.txt $D/q305-base 3 > $D/q305-base.log 2>&1
touch $D/census.done
