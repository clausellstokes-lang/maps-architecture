#!/usr/bin/env bash
# census.sh <plat dir> <store dir> <processes>: S1, S3, S4 of the round's 1 493 towns, a JSON a town, resumable
P=$1; O=$2; N=$3; D=/home/user/maps-scratch/waves/check-M0-c-03/s7; mkdir -p "$O"
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
{
for s in 61 1 2 3 4 5; do echo "flat $s"; done
for s in $(seq 6 6 55); do echo "flat $(seq -s' ' $s $((s+5)))"; done; echo "flat 62 63 64 65"; echo "flat 66 67 68 69 70"; echo "flat 60"
for s in $(seq 1 3 21); do echo "river $(seq -s' ' $s $((s+2)))"; done; echo "river 22 23"
for s in $(seq 1 15); do echo "relief60 $s"; echo "relief3000 $s"; done
for a in 1 11 21 31; do echo "relief60t $(seq -s' ' $a $((a+9)))"; done
for a in $(seq 1 20 281); do echo "rivert $(seq -s' ' $a $((a+19)))"; done
for a in 1 11 21; do echo "flat240 $(seq -s' ' $a $((a+9)))"; done
for a in $(seq 1 100 901); do echo "smallriver $(seq -s' ' $a $((a+99)))"; done
} > "$O/jobs"
export P O D
cd "$P" || exit 1
xargs -P "$N" -I{} bash -c 'set -- {}; nice -n 5 node_modules/.bin/tsx --conditions=plat-source "$D/probe/census.mts" "$P" "$O" "$@" >> "$O/err.log" 2>&1' < "$O/jobs"
echo $(find "$O" -name '*.json' | wc -l) > "$O/count"
