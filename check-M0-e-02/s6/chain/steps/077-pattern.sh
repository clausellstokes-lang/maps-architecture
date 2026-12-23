# the registered pattern (M0-e-03 S7's tributary census recipe, the form the round's builder measured): twelve terrains,
# nine bearings (40° steps), no and two tributaries (+90°, −90°), no mouth and estuary, both cells, seeds 1-3: 2 592 runs a side
S=/home/user/maps-scratch/waves/check-M0-e-02/s6
one() { S=/home/user/maps-scratch/waves/check-M0-e-02/s6; [ -e $S/out/pattern/$1.rc ] && return 0; rm -f $S/out/pattern/$1.jsonl; PATTERN=1 SEEDS=1,2,3 TRIBS=0,2 BSTEP=4000 node $S/out/small3-$1.mjs $S/out/pattern/$1.jsonl > $S/out/pattern/$1.log 2>&1; echo $? > $S/out/pattern/$1.rc; }
export -f one
printf 'B\nT\n' | xargs -P 2 -I{} bash -c 'one {}'
wc -l $S/out/pattern/*.jsonl; cat $S/out/pattern/*.rc
! cat $S/out/pattern/*.rc | grep -qv '^0$'
