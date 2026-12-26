#!/usr/bin/env bash
D=/home/user/maps-scratch/waves/trial-e04s10
bash $D/probe/runtr.sh $D/plat $D/scrap583.txt $D/past 2 v=0,S,L,L
touch $D/past.done
