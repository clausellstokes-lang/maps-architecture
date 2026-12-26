#!/bin/bash
# batches: the budget for mutants is read while none of this lane's mutants runs, then that many run at once, each in its own mirror
M=/home/user/maps-scratch/waves/check-M0-e-03/s6/mut
D=/home/user/maps-scratch/waves/check-M0-e-03/s6
echo $$ > $M/sweep.pid
python3 $M/mut.py --list > $M/names.txt
while :; do
  mapfile -t todo < <(while read -r n; do [ -f "$M/$n.rc" ] || echo "$n"; done < $M/names.txt)
  [ ${#todo[@]} -eq 0 ] && break
  K=$(python3 /home/user/maps-architecture/tools/test_budget.py --mutants)
  echo "$(date '+%H:%M:%S') batch of $K, ${#todo[@]} left" >> $M/sweep.batches
  pids=()
  for k in $(seq 1 "$K"); do
    n=${todo[$((k-1))]}; [ -z "$n" ] && continue
    python3 $M/mut.py $D/m$k "$n" & pids+=($!)
  done
  for p in "${pids[@]}"; do wait "$p"; done
done
touch $M/sweep.done
