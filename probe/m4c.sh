B=/home/user/maps-scratch/batch/mirror-2; T=packages/layout/test/siting; S=packages/layout/src/siting
m(){ bash /home/user/maps-scratch/batch/probe/mut.sh $B "$@"; }
m l-digest $S/course.ts "s.replace('THROUGH_STEPS = 4','THROUGH_STEPS = 1')" $T/land.test.ts -t "both strengths"
m f-heur $S/routes.ts "s.replace('[own], toOwn.h, outside)','[own], (v) => 2 * toOwn.h(v), outside)')" $T/fwall.test.ts
m p-draws $S/gates.ts "s.replace('const DEGREES = 360','const DEGREES = 361')" $T/picks.test.ts
m o-again $S/rounded.ts "s.replace('if (rounded.selected[i] === 0) again = true;','if (rounded.selected[i] === 0) again = false;')" $T/rounded.test.ts -t "relief-60 at CITY"
