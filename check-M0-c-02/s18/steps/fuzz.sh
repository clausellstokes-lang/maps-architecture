. /home/user/maps-scratch/waves/check-M0-c-02/s18/steps/common.sh
for m in base new; do
  cp $S/ck/fuzz.mts $S/$m/plat/bench/ck/fuzz.mts
  cd $S/$m/plat/bench/ck || exit 2
  node --conditions=plat-source --import tsx fuzz.mts 1 300 $S/fuzz-$m-1.jsonl > $D/fuzz-$m-1.log 2>&1 &
  node --conditions=plat-source --import tsx fuzz.mts 301 600 $S/fuzz-$m-2.jsonl > $D/fuzz-$m-2.log 2>&1 &
  node --conditions=plat-source --import tsx fuzz.mts 601 900 $S/fuzz-$m-3.jsonl > $D/fuzz-$m-3.log 2>&1 &
  wait
  cat $S/fuzz-$m-1.jsonl $S/fuzz-$m-2.jsonl $S/fuzz-$m-3.jsonl > $S/fuzz-$m.jsonl
  echo "$m: $(wc -l < $S/fuzz-$m.jsonl) squares"
done
[ "$(wc -l < $S/fuzz-new.jsonl)" = 900 ] && [ "$(wc -l < $S/fuzz-base.jsonl)" = 900 ]
