#!/usr/bin/env bash
echo $$ > /home/user/maps-scratch/waves/check-M0-c-05/s10/post.pid
S=/home/user/maps-scratch/waves/check-M0-c-05/s10
until [ -e $S/work.done ]; do sleep 5; done
bash $S/towns.sh $S/tj/jobs2.tsv 3 > $S/towns2.log 2>&1
touch $S/post.done
