echo $$ > /home/user/maps-scratch/waves/b03-s11-work/census/chain.pid
D=/home/user/maps-scratch/waves/b03-s11-work/census
xargs -P ${P:-2} -d '\n' -n 1 $D/one.sh < $D/list.txt > $D/census.log 2>&1; echo $? > $D/census.rc
touch $D/chain.done
