#!/usr/bin/env bash
# census.sh <plat> <store> <procs>
P=$1; O=$2; N=$3; D=/home/user/maps-scratch/waves/build-M0-c-03-s7; mkdir -p "$O"; echo $$ > "$O.pid"
{
for a in $(seq 1 100 901); do echo "smallriver $(seq -s' ' $a $((a+99)))"; done
for s in $(seq 1 6 18); do echo "flat $(seq -s' ' $s $((s+5)))"; done; echo "flat 19 20 21 22 23"
for s in $(seq 1 3 21); do echo "river $(seq -s' ' $s $((s+2)))"; done; echo "river 22 23"
for s in $(seq 1 15); do echo "relief60 $s"; echo "relief3000 $s"; done
for a in 1 11 21 31; do echo "relief60t $(seq -s' ' $a $((a+9)))"; done
for a in $(seq 1 20 281); do echo "rivert $(seq -s' ' $a $((a+19)))"; done
for a in 1 11 21; do echo "flat240 $(seq -s' ' $a $((a+9)))"; done
echo "flat $(seq -s' ' 24 45)"; echo "flat $(seq -s' ' 46 70)"
} > "$O/jobs"
export P O D
cd "$P" || exit 1
xargs -P "$N" -I{} bash -c 'set -- {}; nice -n 5 node_modules/.bin/tsx --conditions=plat-source "$D/probe/l4.mts" "$P" "$O" "$@" >> "$O/err.log" 2>&1' < "$O/jobs"
touch "$O/done"
