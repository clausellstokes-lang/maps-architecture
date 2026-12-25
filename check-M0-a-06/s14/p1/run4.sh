#!/bin/bash
S=/home/user/maps-scratch/waves/check-M0-a-06/s14
echo $$ > $S/p1/run4.pid
until [ -e $S/p1/run3.done ]; do sleep 5; done
xargs -P 2 -L 1 bash $S/pr.sh < $S/p1/jobs4.txt
REV=1 STRICT=1 xargs -P 2 -L 1 bash $S/pr.sh < $S/p1/jobs4b.txt
touch $S/p1/run4.done
