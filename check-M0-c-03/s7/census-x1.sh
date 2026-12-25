#!/usr/bin/env bash
# census-x1.sh: the census of the families with water under the mutant X-1 (mirror m0; the file is restored and compared at the end)
D=/home/user/maps-scratch/waves/check-M0-c-03/s7; P=$D/m0; O=$D/census-x1; N=3; mkdir -p "$O"
export PATH=/root/.local/bin:/opt/node24/bin:$PATH
python3 - <<'PY' || exit 3
f='packages/layout/src/backbone/stage.ts'
T='/home/user/maps-architecture/plat/'+f; M='/home/user/maps-scratch/waves/check-M0-c-03/s7/m0/'+f
old="const end = frameEnds(prev.at, last.at, site.frameRing, lattice.spacingCm).find((e) => !faces.some((ring) => segmentMeetsRing(ring, last.at, e.at)));"
new="const end = frameEnds(prev.at, last.at, site.frameRing, lattice.spacingCm).filter((_e, _i, all) => !faces.some((ring) => segmentMeetsRing(ring, last.at, all[all.length - 1].at))).find((e) => !faces.some((ring) => segmentMeetsRing(ring, last.at, e.at)));"
s=open(T).read(); assert s.count(old)==1; open(M,'w').write(s.replace(old,new))
PY
{
for s in $(seq 1 3 21); do echo "river $(seq -s' ' $s $((s+2)))"; done; echo "river 22 23"
for s in $(seq 1 15); do echo "relief60 $s"; echo "relief3000 $s"; done
for a in 1 11 21 31; do echo "relief60t $(seq -s' ' $a $((a+9)))"; done
for a in $(seq 1 20 281); do echo "rivert $(seq -s' ' $a $((a+19)))"; done
for a in $(seq 1 100 901); do echo "smallriver $(seq -s' ' $a $((a+99)))"; done
} > "$O/jobs"
export P O D
cd "$P" || exit 1
xargs -P "$N" -I{} bash -c 'set -- {}; nice -n 5 node_modules/.bin/tsx --conditions=plat-source "$D/probe/census.mts" "$P" "$O" "$@" >> "$O/err.log" 2>&1' < "$O/jobs"
echo $(find "$O" -name '*.json' | wc -l) > "$O/count"
cp /home/user/maps-architecture/plat/packages/layout/src/backbone/stage.ts "$D/m0/packages/layout/src/backbone/stage.ts"
cmp /home/user/maps-architecture/plat/packages/layout/src/backbone/stage.ts "$D/m0/packages/layout/src/backbone/stage.ts" && echo restored
