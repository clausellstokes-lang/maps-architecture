"""python3 mut.py [ids]: each mutant alone in the lane's mirror, the listed tests, the file restored and compared after each."""
import subprocess,sys,os,filecmp,shutil,re
T='/home/user/maps-architecture/plat/'; M='/home/user/maps-scratch/waves/selfcheck-build-M0-c-03-fix-s12/plat/'; D='/home/user/maps-scratch/waves/build-M0-c-03-s12/'
F='packages/layout/src/backbone/stage.ts'
MADE=['packages/layout/test/backbone/outward.test.ts','packages/layout/test/backbone/meet.test.ts']
N='toEdge|frameEnds|middle of a bridge|50 m inside'
AT="  const at = way > WAY_OUT_CM ? near : first;\n"
m={
 'E1':('the cut at the first rim node always',[(AT,"  const at = first;\n")]),
 'E2':('at the first node at the edge always',[(AT,"  const at = near;\n")]),
 'E3':('50 m for 60',[("const AT_EDGE_CM = 6_000","const AT_EDGE_CM = 5_000")]),
 'E4':('the first node at the edge counted from the start',[("findIndex((n, i) => i >= inner && atEdge(n))","findIndex((n) => atEdge(n))")]),
 'E5':('the first rim node counted from the start',[("findIndex((n, i) => i >= inner && rim[n] === 1)","findIndex((n) => rim[n] === 1)")]),
 'E6':('the dry search bounded to eight',[("for (let i = cut; i < nodes.length; i += 1)","for (let i = cut; i < nodes.length && i <= cut + 8; i += 1)")]),
 'E7':('the slanted place left out',[("ahead = aslant(last, side, d, xs, ys)","ahead = null")]),
 'E8':('its sign turned',[("ASLANT * Math.sign(x * d.y - y * d.x)","-ASLANT * Math.sign(x * d.y - y * d.x)")]),
 'E9':("the corner's bound left out",[("Math.min(Math.max(Math.round(v), Math.min(...of)), Math.max(...of))","Math.round(v)")]),
 'E10':('the new places at one step too',[("const OFF_RIM_STEPS = 1.5","const OFF_RIM_STEPS = 1")]),
 'E11':('"on that same side" left out',[("!sameSide || far(ahead)","far(ahead)")]),
 'E12':('keep read as a constant',[("Math.max(at, keep - 1)","Math.max(at, 3)")]),
 'E13':('the way out 76 m',[("WAY_OUT_CM = 7_500","WAY_OUT_CM = 7_600")]),
 'E14':('the way out 74 m',[("WAY_OUT_CM = 7_500","WAY_OUT_CM = 7_400")]),
 'E15':('75 m exactly is too long',[("way > WAY_OUT_CM","way >= WAY_OUT_CM")]),
 'E16':('with no rim node the way is not read',[(AT,"  const at = first !== -1 && way > WAY_OUT_CM ? near : first;\n")]),
 'E17':('with water before all the road ends at the cut though it has a rim node',[("nodes.slice(0, Math.max(cut, first) + 1)","nodes.slice(0, cut + 1)")]),
 'E18':('with water before all the whole course',[("nodes.slice(0, Math.max(cut, first) + 1)","[...nodes]")]),
 'E19':('a node farther in than the edge taken in the dry search',[("(i === cut || atEdge(nodes[i])) && dry(i)","dry(i)")]),
 'E20':('no search for dry ground',[("&& dry(i)) return","&& (dry(i) || true)) return")]),
 'E21':('straight on up to 2.2 times the distance of the side',[("const ALONG = 2;","const ALONG = 2.2;")]),
 'E22':('straight on up to 1.8 times',[("const ALONG = 2;","const ALONG = 1.8;")]),
 'E23':('straight on never past two steps',[("const ALONG = 2;","const ALONG = 0;")]),
 'E24':('the slant at twice the distance',[("const ASLANT = 1.7","const ASLANT = 2")]),
 'E25':('the foot not offered after the slant',[("const ends = ahead === null ? [side] : [ahead, side];","const ends = ahead === null ? [side] : [ahead];")]),
 'E26':('a road square to the side away from it gets its foot twice',[("  if (turn === 0) return null;\n","")]),
 'E27':('a cut on a bridge stays there',[("return deck === undefined ? cut : outer.slice(0, deck.after + 1);","return cut;")]),
 'E28':('a rim node farther in than 60 m is not at the edge',[("rim[n] === 1 || Math.min(points","Math.min(points")]),
 'E29':('70 m for 60',[("const AT_EDGE_CM = 6_000","const AT_EDGE_CM = 7_000")]),
 'E30':('the foot before the slanted place',[("[ahead, side];","[side, ahead];")]),
 'E31':('the places of a cut road given at two steps alone',[("const OFF_RIM_STEPS = 1.5","const OFF_RIM_STEPS = 2")]),
 'E32':('the way read as nodes, not metres',[("way += Math.sqrt(d2(points[nodes[i - 1]], points[nodes[i]]))","way += 2500")]),
}
out=open(D+'mut.txt','a')
for k in (sys.argv[1:] or m):
    if os.path.exists(D+'mut/'+k+'.rc'): continue
    os.makedirs(D+'mut',exist_ok=True)
    s=open(T+F,encoding='utf-8').read()
    for a,b in m[k][1]:
        assert s.count(a)==1,(k,s.count(a),a); s=s.replace(a,b)
    for t in MADE: shutil.copy(T+t,M+t)
    open(M+F,'w',encoding='utf-8').write(s)
    r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1',*MADE,'-t',N],cwd=M,capture_output=True,text=True,timeout=900)
    shutil.copy(T+F,M+F); assert filecmp.cmp(T+F,M+F,shallow=False)
    txt=r.stdout+r.stderr; open(D+'mut/'+k+'.log','w').write(txt); open(D+'mut/'+k+'.rc','w').write(str(r.returncode))
    reds=[re.sub(r' \d+ms$','',l.strip())[2:110] for l in txt.splitlines() if l.strip().startswith('×')]
    print(k,'RED' if r.returncode else 'GREEN',m[k][0],'|',len(reds),reds[:4],file=out,flush=True)
