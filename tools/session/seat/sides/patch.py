# puts the counting hook into wt-join (reads only; no behaviour moves). Undo: git -C /home/user/wt-join checkout -q -- plat
f='/home/user/wt-join/plat/packages/kernel/src/insert/insertChain.ts'
t=open(f).read()
def rep(a,b):
    global t
    assert t.count(a)==1,(a,t.count(a)); t=t.replace(a,b)
rep("  ctx.chainPath = null;\n  if (openedLog) endIndexBatch(p);\n  return result;\n","  ctx.chainPath = null;\n  if (openedLog) endIndexBatch(p);\n  (globalThis as any).__ins?.({ ctx, points: dec.points, landed: landed.slice(), closed: opts.closed === true, result, start });\n  return result;\n")
rep("    ctx.fifthPick = null;\n    landed.fill(-1);\n","    ctx.fifthPick = null;\n    (globalThis as any).__att = ((globalThis as any).__att ?? 0) + 1;\n    landed.fill(-1);\n")
open(f,'w').write(t)
