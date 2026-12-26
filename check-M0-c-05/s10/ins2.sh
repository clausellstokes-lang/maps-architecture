#!/usr/bin/env bash
echo $$ > /home/user/maps-scratch/waves/check-M0-c-05/s10/ins2.pid
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
S=/home/user/maps-scratch/waves/check-M0-c-05/s10
r1() { local m=$1 f=$2 s=$3; [ -f "$S/j/ins2-$m-$s.rc" ] && return 0; cd "$S/$m/plat/packages/layout" && corepack pnpm exec tsx --conditions=plat-source zzcheck/$f "$s" 20000 > "$S/j/ins2-$m-$s.log" 2>&1; echo $? > "$S/j/ins2-$m-$s.rc"; }
export -f r1; export S
printf '%s\n' 'r1 D insD.ts 11' 'r1 B ins.ts 11' 'r1 D insD.ts 12' 'r1 B ins.ts 12' 'r1 D insD.ts 13' 'r1 B ins.ts 13' | xargs -P 3 -I{} bash -c '{}'
touch $S/ins2.done
