#!/bin/bash
# run.sh NAME MODE PROCS town...   (fix:cfg:seed); a record that stands is not made again
B=$1; M=$2; N=$3; shift 3
W=/home/user/maps-scratch/waves/build-c04s9
one() { IFS=: read -r f c s <<< "$1"; o=$W/out/$B-$M/$f-$c-$s.json; [ -f "$o" ] && exit 0; timeout 1500 node $W/bin/$B.mjs $f $c $s $o $M 2>&1 | tail -3 >> $W/log/$B-$M.log; }
export -f one; export B M W; mkdir -p $W/out/$B-$M
printf '%s\n' "$@" | xargs -P $N -I{} bash -c 'one {}'
