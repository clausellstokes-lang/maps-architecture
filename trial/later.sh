#!/usr/bin/env bash
# later.sh: the tests, the mutants, then S5 on both sides
T=/home/user/maps-scratch/waves/trial
python3 $T/mut.py > $T/mut.log 2>&1; echo done > $T/mut.done
