#!/bin/bash
# towns S1 to S5 on the joined arms (rehearsal), three at a time, one process a town, resumable: one jsonl a town
export PATH=/opt/node24/bin:$PATH; O=/home/user/maps-scratch/linkb2/towns; mkdir -p $O; cd "$1/plat/bench" || exit 1
one(){ f=$O/$1-$2.jsonl; [ -s "$f" ] && exit 0; node --max-old-space-size=3500 --conditions=plat-source --import tsx fr/town.mts $1 $2 0 $f join 2>&1 | grep -a '^[a-z].* 0 ' | tail -1 | cut -c1-420; }
export -f one; export O
{ for s in 190 239 413; do echo river $s; done; echo relief-60 95; for s in 27 96; do echo relief-3000 $s; done; for s in 1 2 3 4 5 6 7 8; do echo river $s; done; for s in 1 2 3 4 5 6; do echo relief-60 $s; done; for s in 1 2 3 4; do echo relief-3000 $s; done; for s in 1 2 3; do echo relief-60c $s; done; for s in 2 3 4 5 6 7 8; do echo flat $s; done; } | xargs -P 3 -L 1 bash -c 'one $0 $1'
