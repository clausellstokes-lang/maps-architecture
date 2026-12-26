export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s15
cd /home/user/maps-architecture/plat
for t in "flat 11" "river 11" "relief-60 11"; do set -- $t; ( timeout 900 corepack pnpm exec tsx --conditions=plat-source $D/x8/census8.mts /home/user/maps-architecture/plat $1 $2 S8 $D/x8/$1_$2.json > $D/x8/$1_$2.log 2>&1; echo $? > $D/x8/$1_$2.rc ) & done
wait
touch $D/x8/done
