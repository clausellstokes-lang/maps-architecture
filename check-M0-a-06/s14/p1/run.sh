#!/bin/bash
S=/home/user/maps-scratch/waves/check-M0-a-06/s14
echo $$ > $S/p1/run.pid
xargs -P 3 -L 1 bash $S/pr.sh < $S/p1/jobs.txt
touch $S/p1/run.done
