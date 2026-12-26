export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s16; S=$D/seat2
cd $D/mirror || exit 2
for I in m32 m28; do
  python3 $D/mut/apply.py $D/mA $I apply || { echo "apply failed $I"; continue; }
  ROOT=$D/mA $D/mirror/node_modules/.bin/tsx --conditions=plat-source $D/probe/census.mts $S/$I.jsonl $S/j${I#m}.json > $S/$I.log 2>&1; echo $? > $S/$I.rc
  python3 $D/mut/apply.py $D/mA $I restore && echo restored > $S/$I.restored
done
touch $S/done
