#!/bin/bash
S=/home/user/maps-scratch/waves/check-M0-a-06/s14
echo $$ > $S/p1/run2.pid
xargs -P 3 -L 1 bash $S/pr.sh < $S/p1/jobs2.txt
( cd $S/p1; WR=1 bash $S/pr.sh tree gen-tree-wr /home/user/maps-architecture/docs/validation/spec-a06-s14-2026-12-23/probe/gen.mts 800 800000 )
touch $S/p1/run2.done
