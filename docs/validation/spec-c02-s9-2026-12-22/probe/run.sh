#!/bin/bash
# run.sh <tag> '<F json>' files... : bar.mjs over the files, ${P:-3} processes; walls already in the output are kept
cd /home/user/maps-scratch/fq; g=$1; export f=$2; shift 2; mkdir -p bars/$g.d; export g
printf '%s\n' "$@" | shuf --random-source=<(yes) | xargs -P ${P:-3} -n 1 sh -c 'o=bars/$g.d/$(basename $0).jsonl; [ -s $o ] || { node ${BAR:-bar.mjs} $o.tmp "$f" $0 && mv $o.tmp $o; }'; cat bars/$g.d/*.jsonl > bars/$g.jsonl
