#!/bin/bash
# builds wt6: FQ's exact tree (every file hash checked against the index lines of its patch), then C's delta on it
cd /home/user/maps-scratch/wt6; git reset -q --hard 0164e91a; git clean -fdq plat; L=/home/user/maps-scratch/fq/docs/validation/spec-c02-s9-2026-12-22; S=$(git ls-remote origin wip/child-c02s7 | cut -f1); M=$(git merge-base $S 0164e91a)
git diff $M $S -- plat/packages plat/bench | git apply; git diff e7a78d2d^ e7a78d2d -- plat/packages/kernel plat/packages/layout/src | git apply
for d in prototype prototype-band; do sed -E 's#/home/user/maps-scratch/(fix2?|s7)/#\1/#g' /tmp/s8-$d.diff | patch -s -p1; done
python3 - <<'P'
f='plat/packages/layout/src/siting/slice.ts'; s=open(f).read()
def r(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
r("import { CONCERNS, STAGES, type LatticePoint }","import { LATTICE, CONCERNS, STAGES, type LatticePoint }")
r("import { bearingCdeg, HA_CM2, quot }","import { bearingCdeg, distToSegment2, HA_CM2, latticeAt, quot }")
r("  for (const g of b.gates) if (g !== null) gates.push(g);\n","""  const moved: [LatticePoint, LatticePoint][] = [];
  for (const g of b.gates) if (g !== null) {
    const at = clearOfShore(lattice, g);
    if (at !== g.at) moved.push([g.at, at]);
    gates.push(g);
  }
""")
a="  const set = stageOneSet(lattice, b.field, b.threshold.t, gates.map((g) => g.at));\n"
r(a,a+"""  for (const [from, to] of moved) {
    set.outline = set.outline.map((q) => (q.x === from.x && q.y === from.y ? to : q));
    for (const g of gates) if (g.at === from) g.at = to;
  }
""")
open(f,'w').write(s)
P
rm -f $(git ls-files -o plat | grep -E '\.(rej|orig)$')
git apply $L/old-edge/probe/prototype.diff && echo old-edge applied; git apply $L/line5/prototype.diff && echo line5 applied
for f in $(grep '^+++' $L/line5/prototype.diff | sed 's#+++ b/##'); do g=$(grep -A3 "a/$f " $L/line5/prototype.diff | grep ^index | sed -E 's/.*\.\.([0-9a-f]+).*/\1/' | head -1); [ $(git hash-object $f | cut -c1-8) = $g ] && echo "$f OK" || echo "$f DIFFERS"; done
