import re
B='packages/kernel/src/'
def sub(f,a,b,n=1):
    t=open(B+f).read(); assert t.count(a)==n,(f,a,t.count(a)); open(B+f,'w').write(t.replace(a,b))
# counters
sub('index/grid.ts',"export const MAX_ITEM_CELLS = 64;","""export const MAX_ITEM_CELLS = 64;
const I: any = {}; const Z = (): void => { for (const k of Object.keys(I)) delete I[k]; };
export const ixc = I; export const inc = (k: string, v = 1): void => { I[k] = (I[k] ?? 0) + v; };
export const mx = (k: string, v: number): void => { if (v > (I[k] ?? 0)) I[k] = v; };
export const st = { ins: 0, kind: '', lv: 0, m: 0, cut: 0 };
(globalThis as any).__ixReset = Z; (globalThis as any).__ixRead = () => ({ ...I });""")
sub('index/grid.ts',"  if (g.entries.size === 0) return out;\n","  const T = st.cut ? 'cut.' : st.ins ? 'ins.' : 'oth.';\n  inc(T + 'grid.calls'); if (g.entries.size === 0) { inc(T + 'grid.emptyLevel'); return out; }\n  inc(T + 'grid.entriesSum', g.entries.size); inc(T+'grid.largeSum', g.large.size); mx('max.entries.L' + st.m, g.entries.size); mx('max.large.L' + st.m, g.large.size);\n  if (st.kind === 'F' && st.m < st.lv) inc(T + 'grid.facesOnlyCoarser');\n")
sub('index/grid.ts',"  if (cells === null) {\n    //","  if (cells === null) { inc(T + 'grid.scanAll'); inc(T + 'box.scanAll', g.entries.size); if (st.kind === 'F' && st.m < st.lv) inc(T + 'box.facesOnlyCoarser', g.entries.size);\n    //")
sub('index/grid.ts',"  const seen = new Set<number>();\n","  const seen = new Set<number>(); inc(T + 'grid.sets'); inc(T + 'grid.queryCells', cells.length); if (cells.length === 1) inc(T + 'grid.oneCell');\n  if (st.kind === 'F' && st.m < st.lv) inc(T + 'box.facesOnlyCoarser', g.large.size);\n")
sub('index/grid.ts',"    for (const k of s) {\n      if (seen.has(k)) continue;\n      seen.add(k);\n","    for (const k of s) {\n      inc(T + 'cell.visits');\n      if (seen.has(k)) continue;\n      seen.add(k); inc(T + 'box.cells'); if (st.kind === 'F' && st.m < st.lv) inc(T + 'box.facesOnlyCoarser');\n")
sub('index/grid.ts',"  for (const k of g.large) {\n","  for (const k of g.large) {\n    inc(T + 'box.large');\n")
sub('index/grid.ts',"    if (e !== undefined && boxesMeet(e.box, box)) out.push(k);\n  }\n  return out;","    if (e !== undefined && boxesMeet(e.box, box)) { out.push(k); inc(T + 'box.largeHit'); }\n  }\n  inc(T + 'grid.hits', out.length);\n  return out;")
sub('index/query.ts',"import { gridCandidates } from","import { gridCandidates, inc, st } from")
sub('index/query.ts',"  const L = idx.levels[m];\n  const debug","  const L = idx.levels[m]; st.m = m; const T = st.cut ? 'cut.' : st.ins ? 'ins.' : 'oth.';\n  const debug")
sub('index/query.ts',"      const k = part.keys[id];\n","      const k = part.keys[id]; inc(T + 'static.hits'); if (dead.has(k)) inc(T + 'static.dead');\n")
sub('index/query.ts',"    if (part.tree === null) continue;\n","    if (part.tree === null) continue; inc(T + 'static.searches');\n")
sub('index/query.ts',"  const wantV = kinds","  st.lv = level; st.kind = (kinds.vertices ? 'V' : '') + (kinds.edges ? 'E' : '') + (kinds.faces ? 'F' : ''); { const T = st.cut ? 'cut.' : st.ins ? 'ins.' : 'oth.'; inc(T + 'query'); inc(T + 'query.' + st.kind + level); }\n  const wantV = kinds")
f='insert/insertChain.ts'; t=open(B+f).read()
t=t.replace("export function insertChain(","import { st as ixst, inc as ixinc } from '../index/grid.js';\nexport function insertChain(...a: Parameters<typeof insertChain0>): ReturnType<typeof insertChain0> { ixst.ins++; if (ixst.ins === 1) ixinc(ixst.cut ? 'cut.insertions' : 'ins.insertions'); try { return insertChain0(...a); } finally { ixst.ins--; } }\nfunction insertChain0(",1); open(B+f,'w').write(t)
f='faces/split.ts'; sub(f,"  const ins = insertChain(t, plan.points, rows, 'mandatory');","  ixst.cut++; ixinc('cuts'); const c0 = ixst.ins; const ins = (() => { try { return insertChain(t, plan.points, rows, 'mandatory'); } finally { ixst.cut--; ixst.ins = c0; } })();")
t=open(B+f).read(); open(B+f,'w').write("import { st as ixst, inc as ixinc } from '../index/grid.js';\n"+t)
