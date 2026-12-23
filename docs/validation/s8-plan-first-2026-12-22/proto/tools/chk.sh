#!/bin/bash
cd /home/user/maps-scratch/ey; Z="--test-size --frame-ha 900 --walled-ha 30"
printf '%s\n' "integrated 4" "fusion 3" "integrated 1 $Z" "integrated 2 $Z" | M=$1 xargs -P 4 -L1 sh -c 'r=$0; s=$1; shift 1; node run.mjs --s8 $M --run $r --seed $s "$@" --out /dev/null 2>&1 | grep -v "^plan" | cut -c1-1100 | sed "s/^/$r$s /" '
