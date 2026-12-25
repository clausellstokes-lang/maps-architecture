# waits for the before-census, then the after-census and the four neighbour folders at 10 runs, on snap1
D=/home/user/maps-scratch/waves/build-M0-c-01-s9
echo $$ > $D/after.pid
until [ -e $D/census-before/done ]; do sleep 10; done
sed 's/town.mts/town2.mts/' $D/census.sh > $D/census2.sh
bash $D/census2.sh $D/snap1/plat $D/census-after 2 > $D/census-after.log 2>&1
