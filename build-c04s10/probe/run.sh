#!/usr/bin/env bash
# run.sh <plat root> <out dir> <list file> <processes>: one record a town, resumable.
set -u
R=$1; O=$2; F=$3; N=$4
mkdir -p "$O"
one() {
  local n; n=$(echo "$*" | tr ' /{}":,' '_________')
  [ -s "$O/$n.json" ] && return 0
  cd "$R" || exit 2
  corepack pnpm exec tsx --conditions=plat-source /home/user/maps-scratch/waves/build-c04s10/probe/town.mts "$R" $* > "$O/$n.part" 2> "$O/$n.err"
  if [ -s "$O/$n.part" ]; then mv "$O/$n.part" "$O/$n.json"; else echo "{\"name\":\"$*\",\"threw\":\"no output\"}" > "$O/$n.json"; fi
}
export -f one; export R O
xargs -P "$N" -d '\n' -I{} bash -c 'one {}' < "$F"
touch "$O/done"
