export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04/s16
cd $D/mirror
for side in T:$D/mirror B:/home/user/maps-scratch/waves/build-M0-c-04-fix-s16/base V:$D/vB F:$D/vF; do
  ROOT=${side#*:} node_modules/.bin/tsx --conditions=plat-source $D/probe/census.mts $D/pre/${side%%:*}.jsonl $D/probe/pre.json > $D/pre/${side%%:*}.log 2>&1
done
touch $D/pre/done
