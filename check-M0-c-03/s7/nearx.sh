#!/usr/bin/env bash
# nearx.sh: NEAR (test/backbone, full strength, seed 697821214) on m0 with the two surviving mutants X-1 and X-2 applied together; the file is restored at the end
D=/home/user/maps-scratch/waves/check-M0-c-03/s7
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
python3 - <<'PY' || exit 3
f='packages/layout/src/backbone/stage.ts'
T='/home/user/maps-architecture/plat/'+f; M='/home/user/maps-scratch/waves/check-M0-c-03/s7/m0/'+f
s=open(T).read()
for old,new in (
 ("const end = frameEnds(prev.at, last.at, site.frameRing, lattice.spacingCm).find((e) => !faces.some((ring) => segmentMeetsRing(ring, last.at, e.at)));",
  "const end = frameEnds(prev.at, last.at, site.frameRing, lattice.spacingCm).filter((_e, _i, all) => !faces.some((ring) => segmentMeetsRing(ring, last.at, all[all.length - 1].at))).find((e) => !faces.some((ring) => segmentMeetsRing(ring, last.at, e.at)));"),
 ("        routes.push(part);\n        outwards.push({ ordinal: g.ordinal, nodes: [r.nodes[gi], ...nodes] });\n      }\n",
  "        routes.push(part);\n      }\n      outwards.push({ ordinal: g.ordinal, nodes: [r.nodes[gi], ...nodes] });\n")):
    assert s.count(old)==1; s=s.replace(old,new)
open(M,'w').write(s)
PY
cd /home/user/maps-architecture || exit 1
PLAT_FUZZ_SEED=697821214 bash tools/session/near.sh "$D/m0" "$D/nearx" 3 packages/layout/test/backbone > "$D/nearx.log" 2>&1; echo $? > "$D/nearx.rc"
cp /home/user/maps-architecture/plat/packages/layout/src/backbone/stage.ts "$D/m0/packages/layout/src/backbone/stage.ts"
cmp /home/user/maps-architecture/plat/packages/layout/src/backbone/stage.ts "$D/m0/packages/layout/src/backbone/stage.ts" && echo restored
