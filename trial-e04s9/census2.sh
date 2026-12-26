#!/usr/bin/env bash
D=/home/user/maps-scratch/waves/trial-e04s9
bash $D/probe/run.sh $D/v2/plat $D/towns.txt $D/census2 2 v=0,A,B,C,D,E,F,I,ABED,ABED
touch $D/census2.done
