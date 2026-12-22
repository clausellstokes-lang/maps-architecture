#!/bin/bash
# run.sh <plat of the tree measured> <store>: 40 seeds x 2 fixtures x 2 configurations and four towns through S8, three at a time; re-entrant
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; HERE=$(cd "$(dirname "$0")" && pwd); cd "$1" || exit 1; mkdir -p "$2"
cp $HERE/line4.ts bench/src/ex-line4.ts; cp $HERE/s8.ts bench/src/ex-s8.ts
{ for t in "relief-60 1" "relief-60 2" "relief-3000 1" "relief-3000 3"; do echo "ex-s8 $2 $t"; done
  for s in $(seq 1 40); do for c in default coarse; do for f in relief-60 relief-3000; do echo "ex-line4 $2 $f $c $s"; done; done; done; } \
 | xargs -P 3 -L 1 sh -c 'node_modules/.bin/tsx --conditions=plat-source bench/src/$0.ts "$@" || echo "FAILED $0 $*"'
echo "chain ended $(ls "$2"/relief-*.json | wc -l) of 160, s8 $(ls "$2"/s8-*.json | wc -l) of 4"
