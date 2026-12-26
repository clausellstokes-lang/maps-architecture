#!/bin/bash
echo $$ > /home/user/maps-scratch/waves/build-M0-c-03-s12/lay.pid
D=/home/user/maps-scratch/waves/build-M0-c-03-s12; H=/home/user/maps-scratch/waves/hv; T=/home/user/maps-scratch/waves/towns/towns
N=$(python3 /home/user/maps-architecture/tools/test_budget.py)
cat $H/l77.txt $H/l160.txt > $D/l237.txt
bash $T/lay6.sh $D/lay $D/r3 $N $D/l237.txt > $D/r3.out 2>&1; echo $? > $D/r3.rc
touch $D/lay.done
