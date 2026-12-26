#!/usr/bin/env bash
# mktree.sh <copy>: a copy of the base with the tree's growth sources and the readings told
W=/home/user/maps-scratch/waves/build-M0-c-04-fix-s23; C=$1
[ -d "${C:?}/packages" ] || cp -a "$W/base" "${C:?}"
cp /home/user/maps-architecture/plat/packages/layout/src/growth/*.ts "${C:?}/packages/layout/src/growth/"
python3 - "$C" <<'P'
import sys
p=sys.argv[1]+'/packages/layout/src/growth/mainRoads.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
rep("  const off = (e: EdgeRead): number =>","  ((globalThis as any).J3 ??= []).push(edges.map((e) => +(holds(e) / asked).toFixed(4)));\n  const off = (e: EdgeRead): number =>")
rep("  const less = first === null ? null : joined(first());","  if (first !== null) ((globalThis as any).J2 ??= []).push([k, both, course.why]);\n  const less = first === null ? null : joined(first());\n  if (first !== null) ((globalThis as any).J2 ??= []).push(typeof less === 'string' ? less : less === null ? null : 'HOLDS');")
rep("    if (back.includes(null)) break;","    ((globalThis as any).J1 ??= []).push(back.map((b) => b === null ? null : [b.x.way, b.gate]));\n    if (back.includes(null)) break;")
rep("    for (const u of piece) out[u] = 0;\n","    for (const u of piece) out[u] = 0;\n    ((globalThis as any).J5 ??= []).push(+(piece.length * lattice.cellAreaCm2 / HA_CM2).toFixed(2));\n")
open(p,'w').write(s)
P
