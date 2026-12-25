#!/bin/bash
# the same towns with the cure, then without it, in one worktree
W=/home/user/wt-group; R=/home/user/maps-scratch/j2; T=()
for s in $(seq 1 24) 61 65; do T+=("flat $s"); done
for s in $(seq 1 12) 20 190 239 413; do T+=("river $s"); done
for s in 1 6 12 44 64 95; do T+=("relief-60 $s"); done
for s in 1 9 15 20 88 197; do T+=("relief-60c $s"); done
for s in 1 11 12 13 14 16 24 27 79 96; do T+=("relief-3000 $s"); done
bash $R/../j2towns.sh $W $R/ends-new 3 "${T[@]}" > $R/ends-new.log 2>&1
cd $W && git checkout -q -- plat/packages
bash $R/../j2towns.sh $W $R/ends-old 3 "${T[@]}" > $R/ends-old.log 2>&1
echo CENSUS DONE
