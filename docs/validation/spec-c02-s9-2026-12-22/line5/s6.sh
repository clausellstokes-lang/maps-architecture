#!/bin/bash
# sets.sh <tag> '<C json or empty>' <P> kind:seed ... : towns at 150 m, results in out/<tag>.jsonl
cd /home/user/maps-scratch/l5; g=$1; export C=$2; P=$3; shift 3; mkdir -p out/$g.d; export g
printf '%s\n' "$@" | xargs -P $P -n 1 sh -c 'k=${0%:*}; s=${0#*:}; f=out/$g.d/$k-$s.jsonl; [ -s $f ] || node ${BIN:-town.mjs} $k $s ${R:-150} $f "${TAG:-}" > /dev/null 2>&1'; cat out/$g.d/*.jsonl > out/$g.jsonl
