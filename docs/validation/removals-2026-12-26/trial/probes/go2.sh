#!/bin/bash
# go.sh <base|tree> <parallel> : eight towns at city size through S8, one part a town, resumable
S=/home/user/maps-scratch/waves/trial-a06/towns; K=$1; mkdir -p $S/$K
one() { K=$1; T=$2; f=$S/$K/${T//:/-}; [ -f $f.rc ] && [ "$(cat $f.rc)" = 0 ] && return; node $S/$K.mjs $T --last S8 > $f.json 2> $f.err; echo $? > $f.rc; }
export -f one; export S
printf '%s\n' $LIST | xargs -P 1 -I{} bash -c "one $K {}"
