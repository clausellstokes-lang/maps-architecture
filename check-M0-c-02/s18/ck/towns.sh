#!/bin/bash
# towns.sh <mirror> <out dir> <list file> <processes>: the towns of the list (lines "family seed"), one process a town, resumable (one .rc a town)
S=/home/user/maps-scratch/waves/check-M0-c-02/s18
m=$1; o=$S/$2; l=$3; n=$4
mkdir -p "$o"
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
cd "$S/$m/plat/bench/ck" || exit 2
one() {
  local fam=$1 seed=$2 o=$3
  [ -f "$o/$fam-$seed.rc" ] && return 0
  if [ "$fam" = rivers ]; then export HA=30:6; else unset HA; fi
  node --conditions=plat-source --import tsx town1.mts "$fam" "$seed" "$o" > "$o/$fam-$seed.log" 2>&1
  echo $? > "$o/$fam-$seed.rc"
}
export -f one
xargs -P "$n" -L 1 bash -c 'one "$0" "$1" "'"$o"'"' < "$l"
