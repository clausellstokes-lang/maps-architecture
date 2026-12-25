#!/bin/bash
# the cutter's debug log on the joined arms: kind:seed …
export PATH=/opt/node24/bin:$PATH PLANFIRST=switch; O=/home/user/maps-scratch/linkb2/dbg; mkdir -p $O; cd /home/user/wt-amend9/plat/bench || exit 1
one(){ k=$1; s=$2; ROLES=$O/$k-$s.roles.jsonl CDOUT=$O/$k-$s.cd.jsonl node --max-old-space-size=5000 --conditions=plat-source --import tsx fr/zz-joined.mts $k $s 0 $O/$k-$s.jsonl "FULL=1" 2>&1 | tail -2 | cut -c1-300; }
export -f one; export O
for x in "$@"; do echo ${x%%:*} ${x##*:}; done | xargs -P 2 -L 1 bash -c 'one $0 $1'
