import sys
P='/home/user/wt-eh1/plat/packages/kernel/src/insert/insertChain.ts'
K='/home/user/maps-scratch/a05s18/insertChain.head.ts'
import os,shutil
if not os.path.exists(K): shutil.copy(P,K)
s=open(K).read()
a="""    if (isItemLive(p, item)) indexChange(p, item);
    else indexDelete(p, item);
  }
"""
assert s.count(a)==1
live="isItemLive(p, { kind: w.kind, level: w.level, slot: w.slot })"
f={'none':'',
 'cure':f"  const kept = log.writes.slice(m.log).filter((w) => {live});\n  log.writes.length = m.log;\n  for (const w of kept) log.writes.push(w);\n",
 'all':"  log.writes.length = m.log;\n",
 'inserts':f"  const kept = log.writes.slice(m.log).filter((w) => {live} || w.op !== 'insert');\n  log.writes.length = m.log;\n  for (const w of kept) log.writes.push(w);\n"}[sys.argv[1]]
open(P,'w').write(s.replace(a,a+f))
