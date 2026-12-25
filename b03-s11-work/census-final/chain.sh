echo $$ > /home/user/maps-scratch/waves/b03-s11-work/census-final/chain.pid
D=/home/user/maps-scratch/waves/b03-s11-work/census-final
xargs -P $(python3 /home/user/maps-architecture/tools/test_budget.py) -d '\n' -n 1 $D/one.sh < $D/list.txt > $D/census.log 2>&1; echo $? > $D/census.rc
touch $D/chain.done
