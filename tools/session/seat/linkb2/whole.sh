#!/bin/bash
# whole towns S1 to S8 on the joined arms with the faster cutter; $1 processes, then kind:seed …; one jsonl a town
export PATH=/opt/node24/bin:$PATH PLANFIRST=switch; O=/home/user/maps-scratch/linkb2/whole; mkdir -p $O; cd /home/user/wt-amend9/plat/bench || exit 1; P=$1; shift
one(){ f=$O/$1-$2.jsonl; [ -s "$f" ] && exit 0; node --max-old-space-size=4500 --conditions=plat-source --import tsx fr/zz-joined.mts $1 $2 0 $f "FULL=1" 2>&1 | grep -av '^$' | tail -1 | cut -c1-420; }
export -f one; export O
for x in "$@"; do echo ${x%%:*} ${x##*:}; done | xargs -P $P -L 1 bash -c 'one $0 $1'
