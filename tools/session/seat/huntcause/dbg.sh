#!/bin/bash
export PATH=/opt/node24/bin:$PATH PLANFIRST=switch; O=/home/user/maps-scratch/huntcause/dbg; mkdir -p $O; cd /home/user/wt-plan/plat/bench || exit 1; TAG="$(cat /home/user/maps-scratch/huntcause/city.tag.txt),FULL=1"
for x in "$@"; do k=${x%%:*}; s=${x##*:}; ROLES=$O/$k-$s.roles.jsonl CDOUT=$O/$k-$s.cd.jsonl node --max-old-space-size=5000 --conditions=plat-source --import tsx fr/zz-plan.mts $k $s 150 $O/$k-$s.jsonl "$TAG" 2>&1 | tail -3 | cut -c1-300; done
