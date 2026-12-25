#!/usr/bin/env bash
# census.sh <list file> <out dir>: one record a town, one process, resumable; the tree is read, never written.
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
D=/home/user/maps-scratch/waves/check-M0-c-04; F=$1; O=$2; mkdir -p "$O"
cd /home/user/maps-architecture/plat || exit 2
while IFS= read -r line; do
  [ -z "$line" ] && continue
  n=$(echo "$line" | tr ' =' '__')
  [ -s "$O/$n.json" ] && continue
  # shellcheck disable=SC2086
  corepack pnpm exec tsx --conditions=plat-source $D/probe/town.mts /home/user/maps-architecture/plat $line > "$O/$n.part" 2> "$O/$n.err"
  if [ -s "$O/$n.part" ]; then mv "$O/$n.part" "$O/$n.json"; else echo "{\"name\":\"$line\",\"threw\":\"no output\"}" > "$O/$n.json"; fi
done < "$F"
