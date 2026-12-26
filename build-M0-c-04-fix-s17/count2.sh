echo $$ > /home/user/maps-scratch/waves/build-M0-c-04-fix-s17/count2.pid
D=/home/user/maps-scratch/waves/build-M0-c-04-fix-s17
mapfile -t T < $D/all.txt
bash /home/user/maps-scratch/j2towns.sh $D/count $D/c2 1 "${T[@]}" > $D/c2.out 2>&1; echo $? > $D/c2.rc
touch $D/count2.done
