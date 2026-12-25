import subprocess,os,re,sys
M='/home/user/maps-scratch/mut-wt/plat/packages/kernel'; R='src/tx/relevel.ts'; W='src/warp/warp.ts'
G="nearSegment(p, v, dest(p, ha), dest(p, hb), 2)"
muts=[('clean',R,[]),
("the head's comparison",R,[("return levelRows(p, 2 * x, T.level[x]).some((r) => other.includes(r));","return sameList(levelRows(p, 2 * x, T.level[x]), other);")]),
('no row test',R,[("return levelRows(p, 2 * x, T.level[x]).some((r) => other.includes(r));","return true;")]),
('lowest level only',R,[('oneLevel.set(v, new Set(inc.flatMap(','oneLevel.set(v, new Set(inc.filter((h) => inc.every((g) => T.level[g >> 1] >= T.level[h >> 1])).flatMap('),('=> inc.slice(i + 1).filter(','=> inc.filter((q) => inc.every((z) => T.level[z >> 1] >= T.level[q >> 1])).slice(i + 1).filter(')]),
('one level before not asked',R,[("oneLevel.get(v)?.has(pairKey(x, y)) !== true || ","")]),
('two levels allowed after',R,[("|| T.level[x] !== T.level[y]) return false;",") return false;")]),
('the geometry alone',R,[("  if (p.halfEdges.level[hb >> 1] !== m || !"+G+") return false;","  if (m >= 0) return false;")]),
('bound dropped',R,[(" || !"+G,""),("    if (!nearSegment(p, v, ua, ub, 2)) return;\n","")]),
('bound before the batch alone',R,[("    if (!nearSegment(p, v, ua, ub, 2)) return;\n","")]),
('bound at the merge alone',R,[(" || !"+G,"")]),
('own row ignored',R,[(" && !own.has(e)","")]),
('any shape row holds it',R,[(" && !own.has(e)"," && own.size === 0")]),
('exactly two dropped',R,[("round.filter((es) => es.includes(e)).length === 2","round.filter((es) => es.includes(e)).length >= 2")]),
('guard dropped',R,[("  if (strangers !== null) {","  if (strangers !== null && nearSegment(p, v, ua, ub, 2)) { /* free */ } else if (strangers !== null) {")]),
('guard reads every level',R,[("query(p, t.key, T.level[pair[0]] as Level, stretchBox","query(p, t.key, 4 as Level, stretchBox"),(" && p.vertices.level[w] <= T.level[ea]","")]),
('box of the neighbours only',R,[("      if ((p.vertices.flags[u] & VERTEX_SPLIT) === 0) break;\n      const on","      if (vs.length > 0) break;\n      const on")]),
('walk (onStretch) off',R,[("        if (!onStretch(p, v, inc[i], inc[j])) continue;","        continue;")]),
('coarser vertex dissolved',R,[("  if (p.vertices.level[v] < t.level) return;\n","")]),
('coarser vertex lowered',R,[("  if (lv < t.level) return; // as in","  // as in")]),
('warp: identical rows',W,[("rows(g).some((a) => rows(h).some((b) => R.kind[a] === R.kind[b] && R.entity[a] === R.entity[b] && R.ordinal[a] === R.ordinal[b]))","(rows(g).length === rows(h).length && rows(g).every((a) => rows(h).some((b) => R.kind[a] === R.kind[b] && R.entity[a] === R.entity[b])))")]),
('warp: any two of one level',W,[("rows(g).some((a) => rows(h).some((b) => R.kind[a] === R.kind[b] && R.entity[a] === R.entity[b] && R.ordinal[a] === R.ordinal[b]))","(rows(g).length + rows(h).length >= 0)")]),
]
for name,f,rs in muts:
    if len(sys.argv)>1 and name not in sys.argv[1:]: continue
    subprocess.run('git checkout -q -- .',shell=True,cwd=M)
    s=open(f'{M}/{f}').read()
    for a,b in rs: assert s.count(a)==1,(name,s.count(a),a[:60]); s=s.replace(a,b)
    open(f'{M}/{f}','w').write(s)
    o=subprocess.run("corepack pnpm exec vitest run --maxWorkers=2 --project kernel packages/kernel/test/tx/runs.test.ts packages/kernel/test/tx/shape.test.ts packages/kernel/test/tx/restore.test.ts packages/kernel/test/tx/hardening.test.ts packages/kernel/test/tx/removals.test.ts",shell=True,cwd=M+'/../..',env=dict(os.environ,PLAT_FUZZ_RUNS='100',PLAT_FUZZ_SEED='7'),capture_output=True,text=True).stdout
    red=sorted(set(re.findall(r'^ *× (.*?)(?: \d+ms)?$',o,re.M))); red=[r for r in red if not re.match(r'(N-19:|X09|X11|J1, both)',r)]; old=len(set(re.findall(r'^ *× (?:N-19:|X09|X11|J1, both)',o,re.M)))
    q=subprocess.run("corepack pnpm exec tsx --conditions=plat-source ../../gi/cut.mts mut-wt 1500 11",shell=True,cwd=M+'/../..',capture_output=True,text=True).stdout
    g=lambda k:(re.search(rf'"{k}": (\d+)',q) or [0,'?'])[1]
    print(f'{name} | new reds {len(red)}: {"; ".join(r[:52] for r in red[:4])} | known {old}/4 | cut: refused {g("cutRefused")}+{g("dropRefused")} invalid {g("invalid")} throws {g("throws")} alone {g("alone")} more {g("leftMore")} fewer {g("leftFewer")}',flush=True)
subprocess.run('git checkout -q -- .',shell=True,cwd=M)
