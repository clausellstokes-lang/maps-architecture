#!/bin/bash
# pr.sh <mirror name> <out name> <probe file (absolute)> args... ; env passes through
S=/home/user/maps-scratch/waves/check-M0-a-06/s14
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
M=$1; N=$2; X=$3; shift 3
P=$S/$M/plat; cd $P || exit 2
L=$P/$(ls -d node_modules/.pnpm/tsx@*/node_modules/tsx/dist/loader.mjs | head -1)
[ -f $S/p1/$N.rc ] && exit 0
SECONDS=0; node --conditions=plat-source --import "$L" $X $P/packages/kernel "$@" > $S/p1/$N.log 2>&1
R=$?; echo "[${SECONDS}s]" >> $S/p1/$N.log; echo $R > $S/p1/$N.rc
