W=/home/user/maps-scratch/waves/s18; T=/home/user/maps-scratch/s18-trial2; S=/home/user/maps-architecture/tools/session/towns
bash $S/lay.sh $T $W/trial2-raw 1 $W/six2.txt
(until grep -q "ALL DONE" $W/base2-lay.log; do sleep 2; done; bash $S/lay.sh $T $W/trial2-raw 2 $W/rev.txt) &
bash $S/lay.sh $T $W/trial2-raw 1 $W/all107.txt; wait
bash $S/lay.sh /home/user/maps-scratch/s18-base2 $W/base2-raw 1 $W/two.txt
cd $S; python3 sheet.py $W/base2-raw $W/base2-sheet --jobs 2 > $W/base2-sheet.md 2>&1; python3 sheet.py $W/trial2-raw $W/trial2-sheet --jobs 2 > $W/trial2-sheet.md 2>&1; echo CHAIN DONE
