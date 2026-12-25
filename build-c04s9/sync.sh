#!/bin/bash
# var/plat := the tree's growth sources and s5ab tests, with seams-3's capacity.ts
S=/home/user/maps-scratch/waves/build-c04s9; T=/home/user/maps-architecture/plat/packages/layout
cp $T/src/growth/*.ts $S/var/plat/packages/layout/src/growth/; cp $T/test/growth/s5ab/*.ts $S/var/plat/packages/layout/test/growth/s5ab/
cd $S/var && python3 - <<'P'
p='plat/packages/layout/src/growth/capacity.ts'; s=open(p).read()
a="{ enclosure: b.set.selected });"; assert s.count(a)==1
s=s.replace(a,"{ enclosure: b.set.selected, ...(b.spanReachCm === undefined ? {} : { spanReachCm: b.spanReachCm }) });"); open(p,'w').write(s)
P
