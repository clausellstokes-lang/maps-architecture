. /home/user/maps-scratch/waves/check-M0-c-02/s18/steps/common.sh
for m in new base; do
  cp $S/ck/replay.mts $S/$m/plat/bench/ck/replay.mts
  cd $S/$m/plat/bench/ck || exit 2
  for i in 0 1 2; do node --conditions=plat-source --import tsx replay.mts $S/census-b $S/replay-$m-$i.jsonl $i 3 > $D/replay-$m-$i.log 2>&1 & done
  wait
  cat $S/replay-$m-0.jsonl $S/replay-$m-1.jsonl $S/replay-$m-2.jsonl > $S/replay-$m.jsonl
  echo "$m: $(wc -l < $S/replay-$m.jsonl) towns replayed"
done
[ "$(wc -l < $S/replay-new.jsonl)" = 299 ] && [ "$(wc -l < $S/replay-base.jsonl)" = 299 ]
