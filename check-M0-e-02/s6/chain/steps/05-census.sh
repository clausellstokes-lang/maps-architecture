# the 400 census towns to S1, before (census-B.mjs, the base's sources) and after (census-T.mjs, the round's): one process a
# family and side, N side by side (one process each, the budget's number); then Q281's 39 rivers the same way.
S=/home/user/maps-scratch/waves/check-M0-e-02/s6
N=$(python3 /home/user/maps-architecture/tools/test_budget.py); echo "processes at once: $N"
cd $S/out
one() { S=/home/user/maps-scratch/waves/check-M0-e-02/s6; n=$1-$2-$3; [ -e $S/out/census/$n.rc ] && return 0; node $S/out/census-$3.mjs $1 $2 0-99 $S/out/census/$n.jsonl > $S/out/census/$n.log 2>&1; echo $? > $S/out/census/$n.rc; }
export -f one
for f in relief-60 relief-3000; do for c in default coarse; do for s in B T; do echo "$f $c $s"; done; done; done | xargs -P $N -L1 bash -c 'one $0 $1 $2'
q() { S=/home/user/maps-scratch/waves/check-M0-e-02/s6; n=$1-$2-$3; [ -e $S/out/q281/$n.rc ] && return 0; seeds=$(awk -v f=$1 -v c=$2 '$1==f && $2==c {print $3}' $S/out/q281/q281.list | paste -sd,); [ -z "$seeds" ] && { echo 0 > $S/out/q281/$n.rc; return 0; }; node $S/out/census-$3.mjs $1 $2 $seeds $S/out/q281/$n.jsonl > $S/out/q281/$n.log 2>&1; echo $? > $S/out/q281/$n.rc; }
export -f q
for f in relief-60 relief-3000; do for c in default coarse; do for s in B T; do echo "$f $c $s"; done; done; done | xargs -P $N -L1 bash -c 'q $0 $1 $2'
cat $S/out/census/*.rc $S/out/q281/*.rc | sort | uniq -c
wc -l $S/out/census/*.jsonl $S/out/q281/*.jsonl
! cat $S/out/census/*.rc $S/out/q281/*.rc | grep -qv '^0$'
