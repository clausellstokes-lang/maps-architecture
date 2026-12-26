#!/usr/bin/env bash
# census.sh <plat dir> <store> <processes>: one record a town, resumable
P=$1; O=$2; N=$3; mkdir -p "$O"
{ for i in $(seq 1 45); do echo river:$i; done; for i in $(seq 1 20); do echo relief-60:$i; done; for i in $(seq 1 12); do echo flat:$i; echo coarse:$i; done; for i in 1 3 11 16 79; do echo relief-3000:$i; done; for i in $(seq 1 24); do echo small:$i; done; for i in 76 84 91 190 207 413; do echo river:$i; done; echo bend:2; } > "$O/towns.txt"
cd "$P" && xargs -P "$N" -n 6 corepack pnpm exec tsx --conditions=plat-source /home/user/maps-scratch/waves/s20-build/town.mts "$P" "$O" < "$O/towns.txt" >> "$O/log" 2>&1
echo $? > "$O/rc"
