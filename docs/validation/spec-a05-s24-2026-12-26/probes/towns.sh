#!/bin/bash
# towns.sh: 38 towns, before and after, one output file a town (resumable), two processes
W=/home/user/maps-scratch/waves/s24/towns; export PATH=/root/.local/bin:/opt/node24/bin:$PATH
T="$(for i in 1 2 3 4 5 6 7 8; do echo fusion:$i:test integrated:$i:test; done) $(for i in 1 2 3 4 5 6 7 8 9 10; do echo relief-60:$i:test relief-3000:$i:test; done) fusion:3 integrated:4"
for t in $T; do for v in before after; do f=$W/$v-${t//:/_}.json; [ -s $f ] || echo "$v $t $f"; done; done | xargs -P 2 -L 1 sh -c 'node '$W'/$0.mjs --last S8 $1 > $2.part 2>$2.err && mv $2.part $2'
touch $W/done
