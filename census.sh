#!/usr/bin/env bash
# census.sh <plat dir> <store> <processes>: every town of the lists, resumable
P=$1; O=$2; N=$3; D=/home/user/maps-scratch/waves/build-M0-c-01-s11; mkdir -p $O
echo $$ > $O.pid
{
for s in 190 239 413; do echo "S5 river $s"; done
for s in 27 96; do echo "S5 relief3000 $s"; done
for a in 1 101 201; do echo "S3 rivert $(seq -s' ' $a $((a+99)))"; done
for a in 41 106 171 236; do echo "S3 relief60t $(seq -s' ' $a $((a+64)))"; done
for a in $(seq 1 100 901); do echo "S3 smallriver $(seq -s' ' $a $((a+99)))"; done
for s in $(seq 1 15); do echo "S5 relief3000 $s"; echo "S5 relief60 $s"; done
echo "S5 relief60c 197"; echo "S5 relief60c 239"
for s in $(seq 1 20) 101 202 303; do echo "S5 river $s"; done
echo "S5 flat $(seq -s' ' 1 12)"; echo "S5 flat $(seq -s' ' 13 20) 101 202 303"
for a in 1 5 9 13 17 21 25 29 33 37; do echo "S5 relief60t $(seq -s' ' $a $((a+3)))"; done
for a in 1 11 21; do echo "S5 flat240 $(seq -s' ' $a $((a+9)))"; done
for a in 1 11; do echo "S5 flat300 $(seq -s' ' $a $((a+9)))"; echo "S5 flat400 $(seq -s' ' $a $((a+9)))"; done
} > $O/jobs
export P O D
cd $P
xargs -P $N -I{} bash -c 'set -- {}; nice -n 10 node_modules/.bin/tsx --conditions=plat-source $D/probe/town2.mts $P $O "$@" >> $O/err.log 2>&1' < $O/jobs
touch $O/done
