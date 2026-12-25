#!/bin/bash
S=/home/user/maps-scratch/waves/check-M0-a-06/s14
echo $$ > $S/p1/run3.pid
STRICT=1 xargs -P 1 -L 1 bash $S/pr.sh < $S/p1/jobs3.txt
touch $S/p1/run3.done
