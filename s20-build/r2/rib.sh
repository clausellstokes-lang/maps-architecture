N=/home/user/maps-scratch/s20-new/plat; T=/home/user/maps-architecture/plat; O=/home/user/maps-scratch/waves/s20-build/r2
while [ ! -e $O/bear.rc ]; do sleep 3; done
cd /home/user/maps-scratch/s20-new/plat
for f in packages/layout/src/growth/mainRoads.ts packages/layout/test/growth/s5cd/ribbon.test.ts packages/layout/test/growth/s5ab/growth.test.ts packages/layout/test/growth/s5ab/later-roads.test.ts packages/layout/test/pipeline/base/run.test.ts packages/layout/test/districts/support.ts; do cp "$T/$f" "$N/$f"; done
one() { corepack pnpm exec vitest run --maxWorkers=1 "${@:2}" > "$O/m-$1.log" 2>&1; echo $? > "$O/m-$1.rc"; }
C=/home/user/maps-scratch/s20-new/plat/packages/layout/src/growth/capacity.ts; M=/home/user/maps-scratch/s20-new/plat/packages/layout/src/growth/mainRoads.ts; B=/home/user/maps-scratch/s20-new/plat/packages/layout/src/pipeline/base.ts
one rib-none packages/layout/test/growth/s5cd/ribbon.test.ts
sed -i 's/const from = ribbon ? b.source : { ...state.field, lattice: b.source.lattice };/const from = b.source;/' $C; cmp $C $T/packages/layout/src/growth/capacity.ts; one rib-source packages/layout/test/growth/s5cd/ribbon.test.ts; cp $T/packages/layout/src/growth/capacity.ts $C
sed -i 's/const from = ribbon ? b.source : { ...state.field, lattice: b.source.lattice };/const from = ribbon ? b.source : { ...b.source, T: state.field.T };/' $C; cmp $C $T/packages/layout/src/growth/capacity.ts; one rib-road packages/layout/test/growth/s5cd/ribbon.test.ts; cp $T/packages/layout/src/growth/capacity.ts $C
sed -i 's/shut || (c.outside \&\& starts.length > 0)/shut/' $M; cmp $M $T/packages/layout/src/growth/mainRoads.ts; one across-c packages/layout/test/growth/s5ab/growth.test.ts -t 'a wall across'; cp $T/packages/layout/src/growth/mainRoads.ts $M
sed -i 's/if (!o.ribbon || wall === undefined) return ok(edge);/return ok(edge);/' $B; cmp $B $T/packages/layout/src/pipeline/base.ts; one run-edge packages/layout/test/pipeline/base/run.test.ts -t "S6's input is the town"; cp $T/packages/layout/src/pipeline/base.ts $B
touch $O/rib.done
