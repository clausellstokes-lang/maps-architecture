. /home/user/maps-scratch/waves/check-M0-c-02/s18/steps/common.sh
for m in base new; do
  cp $S/ck/steady.mts $S/$m/plat/bench/ck/steady.mts
  (cd $S/$m/plat/bench/ck && node --conditions=plat-source --import tsx steady.mts $S/steady-$m.json > $D/steady-$m.log 2>&1) &
done
wait
cat $D/steady-base.log; echo ---- new; cat $D/steady-new.log
[ -s $S/steady-new.json ] && [ -s $S/steady-base.json ]
