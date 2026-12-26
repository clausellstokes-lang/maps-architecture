# run_all.sh: every mutant of mutants.py, two at a time, each in its own mutant mirror (mA, mB) at one worker
D=/home/user/maps-scratch/waves/check-M0-c-04/s16
ids=$(python3 -c "
import sys; sys.path.insert(0,'$D/mut'); import mutants as m; print(' '.join(m.M))")
a=""; b=""; n=0
for i in $ids; do n=$((n+1)); if [ $((n % 2)) = 1 ]; then a="$a $i"; else b="$b $i"; fi; done
( for i in $a; do bash "$D/mut/run_one.sh" "$D/mA" "$i"; done ) &
pa=$!
( for i in $b; do bash "$D/mut/run_one.sh" "$D/mB" "$i"; done ) &
pb=$!
wait $pa; wait $pb
left=0; for i in $ids; do [ -f "$D/mut/$i.rc" ] || left=1; done
cmp -s "$D/mirror/packages/layout/src/growth/shared.ts" "$D/mA/packages/layout/src/growth/shared.ts" || left=1
exit $left
