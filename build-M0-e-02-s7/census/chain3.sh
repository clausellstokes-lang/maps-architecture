cd /home/user/maps-scratch/waves/build-M0-e-02-s7/census
until [ -e c400-T.done ]; do sleep 5; done
until [ -e ../mutants/done ]; do sleep 5; done
for t in B T; do for p in 0 1 2; do node full-$t.mjs full-$t-$p.jsonl $p 3 moved.txt > full-$t-$p.log 2>&1 & done; wait; touch full-$t.done; done
