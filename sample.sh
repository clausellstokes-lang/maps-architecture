T=(); for s in $(seq 1 12); do for k in river relief-60 relief-60c; do T+=("$k $s"); done; done; for s in 1 2 3 4 5 6; do T+=("flat $s" "relief-3000 $s"); done
J=/home/user/maps-architecture/tools/session/seat/j2towns.sh; W=/home/user/maps-scratch/waves
bash $J /home/user/maps-scratch/step0 $W/s-base 2 "${T[@]}" > $W/s-base.log 2>&1 &
bash $J /home/user/maps-scratch/step0t $W/s-trial 2 "${T[@]}" > $W/s-trial.log 2>&1 &
wait
