#!/bin/bash
H=/home/user/maps-scratch/waves/hv; S=/home/user/maps-scratch; T=$S/waves/towns/towns
bash $T/lay6.sh $S/re1-wt $H/r2 3 $H/l77.txt >> $H/r2.out 2>&1
bash $T/lay6.sh $S/re0-wt $H/r0 3 $H/l160.txt >> $H/r0.out 2>&1
bash $T/lay6.sh $S/re1-wt $H/r2 3 $H/l160.txt >> $H/r2.out 2>&1
ls $H/r0/*.jsonl | wc -l; ls $H/r2/*.jsonl | wc -l
