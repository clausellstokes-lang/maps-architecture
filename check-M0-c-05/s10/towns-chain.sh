#!/usr/bin/env bash
echo $$ > /home/user/maps-scratch/waves/check-M0-c-05/s10/towns.pid
S=/home/user/maps-scratch/waves/check-M0-c-05/s10
bash $S/towns.sh $S/tj/jobs.tsv 2 > $S/towns.log 2>&1
touch $S/towns.done
