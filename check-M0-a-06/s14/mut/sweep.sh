#!/bin/bash
# sweep.sh <mirror> <ids...> : the mutants of one mirror one after another; pid and done-file
S=/home/user/maps-scratch/waves/check-M0-a-06/s14
M=$1; echo $$ > $S/mut/sweep-$M.pid
bash $S/mut/run.sh "$@"
touch $S/mut/sweep-$M.done
