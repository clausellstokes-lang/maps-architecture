#!/usr/bin/env bash
# mutrun.sh <mirror dir> <mutant id>...: the mutants one after another in one mirror
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
M=$1; shift
for id in "$@"; do python3 /home/user/maps-scratch/waves/check-M0-c-02/s16/mut.py "$M" "$id"; done
