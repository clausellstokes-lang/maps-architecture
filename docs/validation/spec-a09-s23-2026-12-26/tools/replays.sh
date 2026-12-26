#!/usr/bin/env bash
# replays.sh <procs> <tree> <town:mode> ...
export PATH=/root/.local/bin:/opt/node24/bin:$PATH; N=$1; export TREE=$2; shift 2
printf '%s\n' "$@" | xargs -P "$N" -I{} bash -c 'IFS=: read t m <<< "{}"; cd /home/user/maps-scratch/$TREE/plat && node --conditions=plat-source --import tsx /home/user/maps-scratch/ahead-wt/plat/bench/test/zz/replay.mts $PWD /home/user/maps-scratch/waves/towns/$t.json $m > /home/user/maps-scratch/waves/replay-$TREE-$t-$m.log 2>&1'
