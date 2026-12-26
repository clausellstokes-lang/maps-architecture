import subprocess,sys,os,shutil,re,json,filecmp
from concurrent.futures import ThreadPoolExecutor
import threading
M='/home/user/maps-scratch/waves/selfcheck-build-M0-c-01-fix-s21/'; T='/home/user/maps-architecture/plat/packages/layout/'
OUT='/home/user/maps-scratch/waves/build-M0-c-01-fix-s21/mutants/'; os.makedirs(OUT,exist_ok=True)
MIR=[M+'plat/',M+'b/plat/',M+'c/plat/']
B,P,S,K,C=('src/siting/'+f+'.ts' for f in('bank','plaza','streets','thread','slice'))
sq,st,se,th,fr=(f+'.test.ts' for f in('square','streets','second-look','thread','fresh'))
W="return width >= NEVER_CROSSED_CM ? wallClearCm(site) : spacingCm;"
MUT={
'1a distance 0':(B,W,"return 0 * width * spacingCm;",[sq]),
'1b 2400':(B,W,"return width >= NEVER_CROSSED_CM ? wallClearCm(site) : spacingCm - 100;",[sq]),
'1c 3800 for all':(B,W,"return width > 0 ? wallClearCm(site) : spacingCm;",[sq]),
'1d 2500 for all':(B,W,"return width < 0 ? wallClearCm(site) : spacingCm;",[sq]),
'1e decks not asked':(P,"if (offDecks(ring)) return","if (offDecks(ring) || true) return",[sq]),
'1f face holds ring':(P,"!insideRing(face, ring[0], true) && ","",[sq]),
'1g ring holds face':(P," && !insideRing(ring, face[0], true)","",[sq]),
'1h second choice':(P,"      clear ??= ring;\n","",[sq]),
'1i third choice':(P,"standsDry(ring, faces, near, () => 1)) dry = ring;","ring.length < 0) dry = ring;",[sq]),
'1j row order':(P,"a.d2 - b.d2 || a.y - b.y || a.x - b.x","a.y - b.y || a.x - b.x",[sq]),
'1k tie turned y':(P,"a.d2 - b.d2 || a.y - b.y || a.x - b.x","a.d2 - b.d2 || b.y - a.y || a.x - b.x",[sq]),
'1l tie turned x':(P,"a.d2 - b.d2 || a.y - b.y || a.x - b.x","a.d2 - b.d2 || a.y - b.y || b.x - a.x",[sq]),
'1m frame not asked':(P,"    if (!ring.every((p) => insideRing(frame, p))) continue;\n","",[sq]),
'2a ladder not asked':(S,"    if (own.ok && own.value !== null) return;\n","",[st]),
'2b ring of nodes open':(S,"      if (cm >= radiusCm && cm","      if (cm < 0 && cm",[st]),
'2c held open':(S,"  for (const v of held) closed[v] = 1;\n","",[st]),
'2d no dry stretches':(S," || meetsWaterOff(at(c.before), c.entry, shores, [c.entry]) || meetsWaterOff(c.exit, at(c.after), shores, [c.exit])","",[st]),
'2e no line 2':(S,"    if (bad.length === 0) return;\n","    if (bad.length >= 0) return;\n",[st]),
'2f deck never shut':(S,"(told.includes(d) ? without : told).push(d);","told.push(d);",[st]),
'3a one front node':(B,"s.within === undefined || s.taken !== undefined ? FRONT_TRIED : 1","s.within === undefined ? FRONT_TRIED : 1",[se]),
'3b (c) left out':(C,"  if (found.gate !== null || !again) return found;","  if (found.gate !== null || again || !again) return found;",[se]),
'3c reach 100 m':(B,"DECK_REACH_CM = 15_000","DECK_REACH_CM = 10_000",[se]),
'3d taken ignored':(B,"(s.taken === undefined ? !isClosed(view, i) : s.taken[i] === 1 || astray(i, u))","!isClosed(view, i)",[se]),
'3e detour left out':(B,"s.taken[i] === 1 || astray(i, u)","s.taken[i] === 1",[se,th]),
'3f second look first':(C,"let { gate: bridge } = lookFor(ground, false);","let { gate: bridge } = lookFor(ground, true);",[se]),
'4a dry end at its place':(K,"const AT_END = 0.95;","const AT_END = 9;",[th]),
'4b fold test out':(K,"< 2 * LEAST_TRIANGLE_CM2) return null;","< -Infinity) return null;",[th]),
"4c square's nodes offered":(K,"new Set([...lattice.reservedNodes, ...lattice.attachNodes.flat()])","new Set<number>()",[th]),
'4d long steps kept':(K,"  if (long !== undefined) {","  if (long !== undefined && cm < 0) {",[th]),
'4e price not asked':(K,"now === Infinity ? Infinity : weights[e]","weights[e]",[th]),
'4f wet beyond the ends':(K,"t < 0 || t > cm) continue;","t > cm) continue;",[th]),
'4g no line 4':(C,"const on = threaded(solved, deck);","const on = threaded(solved, deck) === null ? null : null as Lattice | null;",[th]),
'5a offers not left out':(C,"[...tried.map((v) => points[v]), ...standing]","[...standing]",[fr]),
'5b exit not asked':(C,"if (out === null || standing.some((g) => distance(g, out.at) <= apartCm)) continue;","if (out === null) continue;",[fr]),
'5c way back not asked':(C,"        if (round === null) continue;\n        work += round.charged;","        work += round?.charged ?? 0;",[fr]),
'5d spacing not preferred':(C,"      if (spaced) break;","      break;",[fr]),
'5e two places':(C,"FRESH_DRAWS = 5","FRESH_DRAWS = 2",[fr]),
'5f no redraw at a drop':(C,"      solved ??= drawAfresh(at, earlier, standing, b);\n","",[fr]),
'5g no redraw at a way back':(C,"        if (next === null) continue;\n","        if (next === null || next !== null) continue;\n",[fr]),
}
lock=threading.Lock(); free=list(MIR)
def one(name):
    f,a,b,tests=MUT[name]; key=re.sub(r'[^0-9a-z]+','-',name); out=OUT+key
    if os.path.exists(out+'.rc'): return
    with lock: m=free.pop()
    try:
        src=open(T+f).read(); assert src.count(a)==1,(name,src.count(a))
        d=m+'packages/layout/'
        for g in(B,P,S,K,C,'src/siting/types.ts','src/siting/wide.ts'): shutil.copyfile(T+g,d+g)
        for g in[sq,st,se,th,fr,'riverside.ts']: shutil.copyfile(T+'test/siting/'+g,d+'test/siting/'+g)
        open(d+f,'w').write(src.replace(a,b))
        with open(out+'.log','w') as h: rc=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1',*['packages/layout/test/siting/'+t for t in tests]],cwd=m,stdout=h,stderr=subprocess.STDOUT,timeout=1500).returncode
        shutil.copyfile(T+f,d+f); assert filecmp.cmp(T+f,d+f,False)
        open(out+'.rc','w').write(str(rc)); print(name,'RED' if rc else 'SURVIVED',flush=True)
    finally:
        with lock: free.append(m)
names=[n for n in MUT if len(sys.argv)<2 or any(n.startswith(x) for x in sys.argv[1:])]
for n in names: assert open(T+MUT[n][0]).read().count(MUT[n][1])==1,(n,open(T+MUT[n][0]).read().count(MUT[n][1]))
with ThreadPoolExecutor(2) as p: list(p.map(one,names))
open(OUT+'done','w').write('')
