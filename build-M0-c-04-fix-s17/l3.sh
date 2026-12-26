D=/home/user/maps-scratch/waves/build-M0-c-04-fix-s17; mapfile -t T < $D/forks.txt
bash /home/user/maps-scratch/j2towns.sh $D/count $D/l3 1 "${T[@]}" > $D/l3.out 2>&1; touch $D/l3.done
