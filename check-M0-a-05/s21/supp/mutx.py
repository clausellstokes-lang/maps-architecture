#!/usr/bin/env python3
"""mutx.py <plat dir> <id> : the second seat's supplementary variants (exact text, one place each)."""
import sys
IC='packages/kernel/src/insert/insertChain.ts'; OR='packages/kernel/test/insert/step3-5/shapeOracle.ts'; RL='packages/kernel/src/tx/relevel.ts'
G="if (!split(v) || p.vertices.level[v] > n) continue;"
AGG="  return [...idleRows(p), ...missingRows(p), ...extraRows(p)];"
M={
 # the entry's 'the vertex's level not read', whole: both reads (m05 + m13)
 'c05':[(IC,G,"if (!split(v)) continue;"),(IC,"        if (p.vertices.level[v] <= n) path.push(v);","        path.push(v);")],
 # a probe, no mutant: is an own vertex ever finer than the batch? (then m05's guard is live)
 'p05':[(IC,G,"if (p.vertices.level[v] > n) throw new Error('S21-PROBE: an own vertex finer than the batch');\n    if (!split(v)) continue;")],
 # the composite without extraRows, under a source fault that writes rows too many (m09)
 'x2':[(IC,"      addBends(p, path, own);","      for (const q of path) own.add(q);"),(OR,AGG,"  return [...idleRows(p), ...missingRows(p)];")],
 # the composite without idleRows, under M0-a-06's settlement off (m31)
 'x3':[(RL,"  const rows = rowsOn(p, 'vertex', v).filter((r) => isShape(R.kind[r]));\n  if (rows.length === 0) return false;","  const rows = rowsOn(p, 'vertex', v).filter((r) => isShape(R.kind[r]));\n  if (rows.length >= 0) return false;"),(OR,AGG,"  return [...missingRows(p), ...extraRows(p)];")],
 # the composite without idleRows AND without extraRows, under the settlement off
 'x4':[(RL,"  const rows = rowsOn(p, 'vertex', v).filter((r) => isShape(R.kind[r]));\n  if (rows.length === 0) return false;","  const rows = rowsOn(p, 'vertex', v).filter((r) => isShape(R.kind[r]));\n  if (rows.length >= 0) return false;"),(OR,AGG,"  return [...missingRows(p)];")],
}
root,mid=sys.argv[1],sys.argv[2]
for f,old,new in M[mid]:
    path=root+'/'+f; s=open(path,encoding='utf8').read(); c=s.count(old)
    if c!=1: print(f'{mid}: {f}: expected 1 place, found {c}'); sys.exit(3)
    open(path,'w',encoding='utf8').write(s.replace(old,new))
print(mid,'applied')
