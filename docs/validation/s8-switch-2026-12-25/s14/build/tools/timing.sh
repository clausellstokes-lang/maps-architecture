#!/bin/bash
# timing.sh <rounds> : S8 alone on each of the forty inputs, base and form in turn, one process at a time; a run that has its line is left.
S=/home/user/maps-scratch/waves/M0-b-03/s14
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
mkdir -p "$S/timing" "$S/form-2"
for r in $(seq 1 "$1"); do
  while read -r k n; do
    if [ $((r % 2)) = 1 ]; then two="town-base town-form"; else two="town-form town-base"; fi
    for w in $two; do
      grep -q "^$k-$n $r $w " "$S/timing/lines" 2>/dev/null && continue
      cd "$S/$w/plat/bench" || exit 1
      l=$(timeout 600 node --max-old-space-size=3500 --conditions=plat-source --import tsx fr/replay.mts "/home/user/maps-scratch/caps/$k-$n.cap" "/home/user/maps-scratch/waves/trial-s14/base2/$k-$n.jsonl" "$S/timing/$w.jsonl" 2>&1 | tail -1 | sed -n 's/.* cpu \([0-9]*\) .*/\1/p')
      echo "$k-$n $r $w $l" >> "$S/timing/lines"
      [ "$w" = town-form ] && [ "$r" = 1 ] && cp "$S/timing/$w.jsonl" "$S/form-2/$k-$n.jsonl"
    done
  done < /home/user/maps-scratch/towns40.txt
  touch "$S/timing/round-$r"
done
