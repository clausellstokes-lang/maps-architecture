#!/usr/bin/env bash
# s8run.sh <plat> <list: out|args> <dir>: whole towns to S8, one after another, resumable
mkdir -p "$3"; cd "$1" || exit 1
while IFS='|' read -r o a; do [ -s "$3/$o.json" ] && continue
  # shellcheck disable=SC2086
  corepack pnpm exec tsx --conditions=plat-source /home/user/maps-scratch/waves/trial-e04s9/probe/s9.mts "$1" $a "dump=$3/$o.dump.json" > "$3/$o.new" 2> "$3/$o.err" < /dev/null; [ -s "$3/$o.new" ] && mv "$3/$o.new" "$3/$o.json"
done < "$2"; touch "$3/done"
