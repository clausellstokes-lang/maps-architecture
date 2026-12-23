# the small fixtures through runRivers + runS1, before (B) and after (T): 2 880 runs a side, one process a side
S=/home/user/maps-scratch/waves/check-M0-e-02/s6
mkdir -p $S/out/small
one() { S=/home/user/maps-scratch/waves/check-M0-e-02/s6; [ -e $S/out/small/$1.rc ] && return 0; node $S/out/small-$1.mjs $S/out/small/$1.jsonl > $S/out/small/$1.log 2>&1; echo $? > $S/out/small/$1.rc; }
export -f one
printf 'B\nT\n' | xargs -P 2 -I{} bash -c 'one {}'
wc -l $S/out/small/*.jsonl; cat $S/out/small/*.rc
! cat $S/out/small/*.rc | grep -qv '^0$'
