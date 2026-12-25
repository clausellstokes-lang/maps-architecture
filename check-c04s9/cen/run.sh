#!/bin/bash
# run.sh <bundle name: tree|base> <processes> <list file>...   one record a town; a record that stands is not made again
W=/home/user/maps-scratch/waves/check-c04s9/cen
N=$1; P=$2; shift 2
one() { IFS=: read -r f c s <<< "$1"; o=$W/out-$N/$f-$c-$s.json; [ -f "$o" ] && exit 0; timeout 1500 node $W/$N.mjs "$f" "$c" "$s" "$o" 2>&1 | tail -2 >> $W/out-$N.log; [ -f "$o" ] || echo "$1 NO RECORD (timeout or crash)" >> $W/out-$N.log; }
export -f one; export N W; mkdir -p $W/out-$N
cat "$@" | xargs -P "$P" -I{} bash -c 'one {}'
