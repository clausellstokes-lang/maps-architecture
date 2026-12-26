. /home/user/maps-scratch/waves/check-M0-c-02/s18/steps/common.sh
$S/bgv.sh base chain pinsbase-run "$(budget)" $E/slant.test.ts $E/spike.test.ts $E/course.test.ts $E/repair.test.ts
echo "exit $(cat $D/pinsbase-run.rc) (red is expected: the pins on the base's source)"
