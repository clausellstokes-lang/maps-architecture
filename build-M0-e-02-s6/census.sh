# census.sh: re-entrant; one exit-code file per part
W=/home/user/maps-scratch/waves/build-M0-e-02-s6; cd $W; mkdir -p c; export W
one(){ n=$1; shift; [ -e c/$n.rc ] && return; node "$@" c/$n.jsonl > c/$n.log 2>&1; echo $? > c/$n.rc; }
small(){ n=small-$1-$2-$3; [ -e c/$n.rc ] && return; rm -f c/$n.jsonl; node out/small-$1.mjs $3 3 c/$n.jsonl $2 > c/$n.log 2>&1; echo $? > c/$n.rc; }
export -f one small
{ for v in before tree; do for f in relief-60 relief-3000; do for c in default coarse; do echo "one town-$v-$f-$c out/towns-$v.mjs $f $c 0-99"; done; done; done
for v in before tree; do awk '{k=$1" "$2; s[k]=s[k]","$3} END{for(k in s) print k, substr(s[k],2)}' ../../river-steps/q281.list | while read f c l; do echo "one q281-$v-$f-$c out/towns-$v.mjs $f $c $l"; done; done
for m in 0 2; do for v in before tree; do for k in 0 1 2; do echo "small $v $m $k"; done; done; done; } | xargs -P $(python3 /home/user/maps-architecture/tools/test_budget.py) -I{} bash -c '{}'
touch c/done
