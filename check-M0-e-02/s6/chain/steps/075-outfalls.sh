# the 400 census towns again with terrain.outfalls (S1 (9)) recorded, before (B) and after (T)
S=/home/user/maps-scratch/waves/check-M0-e-02/s6
N=$(python3 /home/user/maps-architecture/tools/test_budget.py); echo "processes at once: $N"
one() { S=/home/user/maps-scratch/waves/check-M0-e-02/s6; n=$1-$2-$3; [ -e $S/out/outfalls/$n.rc ] && return 0; node $S/out/outfalls-$3.mjs $1 $2 0-99 $S/out/outfalls/$n.jsonl > $S/out/outfalls/$n.log 2>&1; echo $? > $S/out/outfalls/$n.rc; }
export -f one
for f in relief-60 relief-3000; do for c in default coarse; do for s in B T; do echo "$f $c $s"; done; done; done | xargs -P $N -L1 bash -c 'one $0 $1 $2'
wc -l $S/out/outfalls/*.jsonl | tail -1
! cat $S/out/outfalls/*.rc | grep -qv '^0$'
