#!/usr/bin/env bash
# towns.sh <jobs.tsv> <processes>: the trial's town reader (census.ts) in a mirror, one job a chunk of towns; re-entrant (a town's JSON is kept).
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
S=/home/user/maps-scratch/waves/check-M0-c-05/s10
J=$1; N=$2; export S J
run1() {
  local n=$1; [ -f "$S/tj/$n.rc" ] && return 0
  local m o c; m=$(awk -F'\t' -v n="$n" '$1==n{print $2}' "$J"); o=$(awk -F'\t' -v n="$n" '$1==n{print $3}' "$J"); c=$(awk -F'\t' -v n="$n" '$1==n{print $4}' "$J")
  cd "$S/$m/plat/packages/layout" || exit 2
  # shellcheck disable=SC2086
  if [ "$m" = D ]; then PLAT_DUAL_LOG="$S/dual/$n.log" corepack pnpm exec tsx --conditions=plat-source census-s9/census.ts "$S/$o" $c > "$S/tj/$n.log" 2>&1
  else corepack pnpm exec tsx --conditions=plat-source census-s9/census.ts "$S/$o" $c > "$S/tj/$n.log" 2>&1; fi
  echo $? > "$S/tj/$n.rc"
}
export -f run1
cut -f1 "$J" | xargs -P "$N" -I{} bash -c 'run1 {}'
