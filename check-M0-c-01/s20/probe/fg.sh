W=/home/user/maps-scratch/waves/check-M0-c-01
D=/home/user/maps-scratch/waves/check-M0-c-01/s20
T=/home/user/maps-architecture/plat
sed 's/!(besideDeck(a) \&\& besideDeck(b))/!(besideDeck(a) || besideDeck(b))/' $T/packages/layout/src/siting/bank.ts > /home/user/maps-scratch/waves/check-M0-c-01/m5/packages/layout/src/siting/bank.ts
sed 's/beyond(near, far, quay))/beyond(near, far, 2 * quay))/' $T/packages/layout/src/siting/bank.ts > /home/user/maps-scratch/waves/check-M0-c-01/m1/packages/layout/src/siting/bank.ts
cd $T
r() { ROOT=$1 node_modules/.bin/tsx --conditions=plat-source $W/probe/twodecks.mts > $D/two-$2.log 2>&1; ROOT=$1 node_modules/.bin/tsx --conditions=plat-source $D/probe/turn.mts > $D/turn-$2.log 2>&1; [ $2 = tree ] || ROOT=$1 node_modules/.bin/tsx --conditions=plat-source $W/probe/census.mts $D/census/b1-$2.jsonl /home/user/maps-scratch/waves/build-M0-c-01-fix-s20/probe/both-1.json > $D/b1-$2.log 2>&1; }
r $T tree & r $W/m5 f & r $W/m1 g &
wait
touch /home/user/maps-scratch/waves/check-M0-c-01/s20/fg.done
