# Q281's places on its 39 rivers as derived before (B) and after (T)
S=/home/user/maps-scratch/waves/check-M0-e-02/s6
for s in B T; do [ -e $S/out/q281/gaps-$s.jsonl ] && rm $S/out/q281/gaps-$s.jsonl; node $S/out/gaps2.mjs $S/out/q281/gaps-$s.jsonl $S/out/q281/relief-*-$s.jsonl || exit 1; done
wc -l $S/out/q281/gaps-*.jsonl
