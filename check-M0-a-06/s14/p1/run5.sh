#!/bin/bash
S=/home/user/maps-scratch/waves/check-M0-a-06/s14
echo $$ > $S/p1/run5.pid
xargs -P 1 -L 1 bash $S/pr.sh < $S/p1/jobs5.txt
touch $S/p1/run5.done
