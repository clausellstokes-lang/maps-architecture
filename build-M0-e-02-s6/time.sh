cd /home/user/maps-scratch/waves/build-M0-e-02-s6
for r in 1 2 3; do for v in before tree; do for t in "relief-60 default 5,7,20" "relief-60 coarse 5,46" "relief-3000 default 13,51,184" "relief-3000 coarse 7,13"; do set -- $t; for s in $(echo $3 | tr , ' '); do node out/time-$v.mjs $1 $2 $s $r $v >> out/time.jsonl; done; done; done; done; touch out/time.done
