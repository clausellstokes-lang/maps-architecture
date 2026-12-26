#!/bin/bash
echo $$ > /home/user/maps-scratch/waves/build-M0-c-03-s12/lay2.pid
D=/home/user/maps-scratch/waves/build-M0-c-03-s12
bash /home/user/maps-scratch/waves/towns/towns/lay6.sh $D/lay $D/r3 1 $D/l237r.txt > $D/r3b.out 2>&1
touch $D/lay2.done
