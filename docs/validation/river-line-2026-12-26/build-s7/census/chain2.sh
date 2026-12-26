cd /home/user/maps-scratch/waves/build-M0-e-02-s7/census
until [ -e small.done ]; do sleep 2; done
for p in 0 1 2; do node s1-T.mjs towns-T-$p.jsonl $p 3 towns.txt > towns-T-$p.log 2>&1; done; touch towns-T.done
for t in B T; do for p in 0 1; do node s1-$t.mjs c400-$t-$p.jsonl $p 2 c400.txt > c400-$t-$p.log 2>&1 & done; wait; touch c400-$t.done; done
