#!/usr/bin/env bash
D=/home/user/maps-scratch/waves/trial-e04s10
bash $D/probe/run.sh $D/plat $D/hq.txt $D/hq 2 v=0,I,I
touch $D/hq.done
bash $D/probe/run.sh $D/plat /home/user/maps-scratch/waves/trial-e04s9/towns.txt $D/all 2 v=0,I,I
touch $D/all.done
