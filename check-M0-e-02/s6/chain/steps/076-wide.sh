# the small fixtures, a wider form: 16 bearings (22.5° steps), one and two tributaries, with and without an estuary, both
# cells, seeds 4-8: 6 400 runs a side, before (B) and after (T), two halves a side
S=/home/user/maps-scratch/waves/check-M0-e-02/s6
one() { S=/home/user/maps-scratch/waves/check-M0-e-02/s6; [ -e $S/out/wide/$1-$2.rc ] && return 0; rm -f $S/out/wide/$1-$2.jsonl; SEEDS=4,5,6,7,8 TRIBS=1,2 BSTEP=2250 node $S/out/small2-$1.mjs $S/out/wide/$1-$2.jsonl $2/2 > $S/out/wide/$1-$2.log 2>&1; echo $? > $S/out/wide/$1-$2.rc; }
export -f one
N=$(python3 /home/user/maps-architecture/tools/test_budget.py)
printf 'B 0\nT 0\nB 1\nT 1\n' | xargs -P $N -L1 bash -c 'one $0 $1'
wc -l $S/out/wide/*.jsonl; cat $S/out/wide/*.rc
! cat $S/out/wide/*.rc | grep -qv '^0$'
