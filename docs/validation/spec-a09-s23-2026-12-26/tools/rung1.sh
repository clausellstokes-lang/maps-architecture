#!/usr/bin/env bash
# rung1.sh <procs> <tree:family:seed:runs> ...   the first-rung census, one log a job
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; N=$1; shift
printf '%s\n' "$@" | xargs -P "$N" -I{} bash -c 'IFS=: read w f s r <<< "{}"; cd /home/user/maps-scratch/$w/plat && node --conditions=plat-source --import tsx packages/kernel/test/zz/rung1.mts $PWD $f $s $r > /home/user/maps-scratch/waves/rung1-$w-$f-$s.log 2>&1; echo $? > /home/user/maps-scratch/waves/rung1-$w-$f-$s.rc'
