#!/bin/bash
# time.sh <bundle> <log> <runs> towns... : one process at a time, a fresh process a run; each row quotes the one-minute load
cd /home/user/maps-scratch/fa; B=$1; L=$2; N=$3; shift 3; rm -f $L $L.done
for i in $(seq $N); do for t in "$@"; do node $B $t >> $L 2>&1; done; done; touch $L.done
