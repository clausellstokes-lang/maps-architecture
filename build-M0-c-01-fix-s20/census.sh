echo $$ > /home/user/maps-scratch/waves/build-M0-c-01-fix-s20/census.pid
cd /home/user/maps-architecture/plat
O=/home/user/maps-scratch/waves/build-M0-c-01-fix-s20
one() { ROOT=$2 node_modules/.bin/tsx --conditions=plat-source $O/probe/census.mts $O/$1-$3.jsonl $O/probe/$4-$3.json > $O/$1-$3.log 2>&1; echo $? > $O/$1-$3.rc; }
part() { one after /home/user/maps-architecture/plat $1 both; one before /home/user/maps-scratch/waves/selfcheck-build-M0-c-01-fix-s20/plat $1 both; one un /home/user/maps-architecture/plat $1 un; }
part 0 & part 1 & part 2 &
wait
touch $O/census.done
