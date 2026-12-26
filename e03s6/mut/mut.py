import subprocess,sys,os,re,shutil,json
SRC='/home/user/maps-architecture/plat/packages/site/src/water/'
MIR='/home/user/maps-scratch/waves/selfcheck-build-M0-e-03-fix-s6/plat'
W=MIR+'/packages/site/src/water/'
OUT='/home/user/maps-scratch/waves/e03s6/mut/'
NEEDLE="if (dot > 0 && dot * dot > NEEDLE_COS * NEEDLE_COS * (ax * ax + ay * ay) * (bx * bx + by * by)) {"
BARB="return barbAt(a, w, b) || barbAt(b, w, a);"
NAMED="const named = attempt.refused?.role === 'shore' ? attempt.refused.entity : undefined;"
OLD="/\\(shore, ([^)]+)\\)/.exec(attempt.detail)?.[1]"
SOUND="if (proveRings(part, covered) === null && !throughWater(part, covered)) {"
HALF="if (keptArea <= leftArea || proveRings(kept, covered) !== null) return null;"
ONTO="return gap > 0 && gap <= OVERLAY_REACH_CM ?"
M=[
('L1-body-never-dropped','stage.ts',"if (at <= 0) break;","break;"),
('L1-riverRefused-not-set','stage.ts',"riverRefused = at === 0;","riverRefused = at === -9;"),
('L1-no-estuary-branch','stage.ts',"named.startsWith('water:estuary:') &&","named.startsWith('no:') &&"),
('L1-pattern-kept-for-tributaries','stage.ts',NAMED,NAMED.replace(": undefined;",": /\\(shore, (water:tributary[^)]+)\\)/.exec(attempt.detail)?.[1];")),
('L1-pattern-kept-for-estuaries','stage.ts',NAMED,NAMED.replace(": undefined;",": /\\(shore, (water:estuary[^)]+)\\)/.exec(attempt.detail)?.[1];")),
('L1-the-old-pattern','stage.ts',NAMED,"const named = "+OLD+";"),
('L1-role-not-read','stage.ts',NAMED,"const named = attempt.refused?.entity;"),
('L1-waterFaces-drops-the-field','faces.ts',"...(r.refused === undefined ? {} : { refused: r.refused })",""),
('L1-attempt-drops-the-field','stage.ts',"...(faces.refused === undefined ? {} : { refused: faces.refused })",""),
('L2-le-for-lt','polygons.ts@provedRings',"Math.abs(area2(c)) < 2 * SLIVER_AREA_CM2","Math.abs(area2(c)) <= 2 * SLIVER_AREA_CM2"),
('L2-winding-of-the-clean','polygons.ts@provedRings',"(area2(r) < 0 &&","(area2(c) < 0 &&"),
('L3-no-barb','offset.ts',BARB,"return false;"),
('L3-only-the-one-before','offset.ts',BARB,"return barbAt(a, w, b);"),
('L3-only-the-one-after','offset.ts',BARB,"return barbAt(b, w, a);"),
('L3-lt-for-le','offset.ts',"segDist2(v, w, z) <= LATTICE.attractCm * LATTICE.attractCm","segDist2(v, w, z) < LATTICE.attractCm * LATTICE.attractCm"),
('L3-27-cm','offset.ts',"segDist2(v, w, z) <= LATTICE.attractCm * LATTICE.attractCm","segDist2(v, w, z) <= 27 * 27"),
('L3-no-60-degrees','offset.ts',"4 * dot * dot > (ax * ax + ay * ay) * (bx * bx + by * by) && ",""),
('L3-fixed-not-read','offset.ts',"if (fixed(w)) return false;",""),
('L3-barbs-with-the-needles','offset.ts',NEEDLE,"if (barbAt(a, v, b) || barbAt(b, v, a) || (dot > 0 && dot * dot > NEEDLE_COS * NEEDLE_COS * (ax * ax + ay * ay) * (bx * bx + by * by))) {"),
('L3-no-needles-after-a-barb','offset.ts',"    out.splice(at, 1);\n    changed = true;","    out.splice(at, 1);\n    changed = false;"),
('L4-step-off','polygons.ts',ONTO,"return gap > 0 && gap <= 0 ?"),
('L4-reach-60','polygons.ts',ONTO,"return gap > 0 && gap <= 60 ?"),
('L4-reach-74','polygons.ts',ONTO,"return gap > 0 && gap <= 74 ?"),
('L5-step-off','polygons.ts',"  if (covered.length > 0) {\n    for (const t of tries)","  if (covered.length < 0) {\n    for (const t of tries)"),
('L5-first-body-too','polygons.ts',"  if (covered.length > 0) {\n    for (const t of tries)","  {\n    for (const t of tries)"),
('L5-half-not-read','polygons.ts',HALF,"if (kept.length === 0 || proveRings(kept, covered) !== null) return null;"),
('L5-half-lt-for-le','polygons.ts',"if (keptArea <= leftArea ||","if (keptArea < leftArea || kept.length === 0 ||"),
('L5-part-not-named','polygons.ts',"  for (const p of left) how.push(","  for (const p of left.slice(9)) how.push("),
('L5-place-not-least-x','polygons.ts',"(q.x < m.x ||","(q.x > m.x ||"),
('L5-place-not-least-y','polygons.ts',"q.x === m.x && q.y < m.y","q.x === m.x && q.y > m.y"),
('L5-shards-not-named','polygons.ts',"? ['shards dropped'] : []","? [] : []"),
('L5-two-old-causes-alone','polygons.ts',"    for (const t of tries) {\n      const s = mendStep(t.rings, reach, covered);","    for (const t of tries) {\n      if (t.cause !== NEAR_TOUCH && t.cause !== MEETS_EARLIER) continue;\n      const s = mendStep(t.rings, reach, covered);"),
('L5-not-proved-together','polygons.ts'," || proveRings(kept, covered) !== null) return null;",") return null;"),
('L5-throughWater-not-read','polygons.ts',SOUND,"if (proveRings(part, covered) === null) {"),
('L5-end-not-read','polygons.ts',"if (endsInLand(kept, simple.pts, reach, covered))","if (kept.length < 0)"),
('L5-no-bound','polygons.ts',"for (let d = 1; d <= END_GAP_CM; d += 1) {","for (let d = 1; d <= length; d += 1) {"),
('L5-no-gap-allowed','polygons.ts',"const END_GAP_CM = 100;","const END_GAP_CM = 1;"),
('L5-gap-101','polygons.ts',"const END_GAP_CM = 100;","const END_GAP_CM = 101;"),
('L5-gap-99','polygons.ts',"const END_GAP_CM = 100;","const END_GAP_CM = 99;"),
('L5-by-metres-alone','polygons.ts',"  while (at + 1 < length && insideRings(rings, pointAtArc(chain, arcs, at + 1))) at += 1;\n",""),
('L5-walked-up','polygons.ts',"if (endsInLand(kept, simple.pts,","if (endsInLand(kept, simple.pts.slice().reverse(),"),
('L5-edge-not-an-end','polygons.ts',"if (insideRings(covered, q) || Math.abs(q.x) >= reach.x || Math.abs(q.y) >= reach.y) return false;","if (insideRings(covered, q)) return false;"),
('L5-chain-end-not-read','polygons.ts',"  if (insideRings(rings, chain[chain.length - 1])) return false;\n",""),
('L5-no-point-stands','polygons.ts',"  if (at < 0) return true;\n",""),
('L5-goes-on-never','polygons.ts',"p.to > keptTo ?","p.to > Infinity ?"),
('L5-goes-on-always','polygons.ts',"p.to > keptTo ?","p.to > -1 ?"),
('L5-stump-not-read','polygons.ts',"if (longest < 2 * width)","if (longest < 0)"),
('L5-stump-gt-for-ge','polygons.ts',"if (longest < 2 * width)","if (longest <= 2 * width)"),
('L5-stump-half-the-width','polygons.ts',"if (longest < 2 * width)","if (longest < width)"),
('L5-stump-before-the-end','polygons.ts',"  if (endsInLand(kept, simple.pts, reach, covered)) return 'its sound parts end in dry land';\n  const width = 2 * simple.half.reduce((m, h) => Math.max(m, h), 0);\n  if (longest < 2 * width) return `no sound part as long as twice its width of ${String(Math.round(width))} cm`;\n","  const width = 2 * simple.half.reduce((m, h) => Math.max(m, h), 0);\n  if (longest < 2 * width) return `no sound part as long as twice its width of ${String(Math.round(width))} cm`;\n  if (endsInLand(kept, simple.pts, reach, covered)) return 'its sound parts end in dry land';\n"),
('L5-text-not-in-the-report','polygons.ts',"if (typeof m === 'string') proved = `${proved}; ${m}`;","if (typeof m === 'string') proved = `${proved}`;"),
('L5-last-text-for-first','polygons.ts',"short ??= kept;","short = kept;"),
('L6-weld-off','polygons.ts',"const welded = weldRing(c, covered, reach);","const welded = c;"),
]
only=sys.argv[1:]
files=['packages/site/test/water/hardening-s6.test.ts']
for f in ('stage.ts','polygons.ts','offset.ts','faces.ts','types.ts'): shutil.copy(SRC+f,W+f)
def run(fs,bail=False):
    env=dict(os.environ,PLAT_FUZZ_SEED='779804154',PLAT_FUZZ_RUNS='10')
    p=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=json','--outputFile='+OUT+'r.json']+(['--bail=1'] if bail else [])+fs,cwd=MIR,env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
    r=json.load(open(OUT+'r.json')); red=[a['title'] for t in r['testResults'] for a in t['assertionResults'] if a['status']=='failed']
    return p.returncode,r['numPassedTests'],r['numFailedTests'],red
res=OUT+'results.tsv'
done=set(l.split('\t')[0] for l in open(res)) if os.path.exists(res) else set()
def rec(*a): open(res,'a').write('\t'.join(map(str,a))+'\n'); print(*a,flush=True)
if 'control' not in done and not only:
    rec('control',*run(files)[:3],'')
for n,f,a,b in M:
    if (only and n not in only) or (not only and n in done): continue
    at=None
    if '@' in f: f,at=f.split('@')
    s=open(SRC+f).read(); lo=s.index('export function '+at+'(') if at else 0
    hi=s.index('\n}\n',lo) if at else len(s)
    c=s[lo:hi].count(a)
    if c!=1: rec(n,'NOT APPLIED',c); continue
    open(W+f,'w').write(s[:lo]+s[lo:hi].replace(a,b)+s[hi:])
    try: r=run(files); w=''
    except Exception as e: r=('ERR',0,0,[str(e)]); w=''
    if r[0]==0:
        r=run(['packages/site/test/water']); w='whole folder: '
    rec(n,r[0],r[1],r[2],w+' | '.join(x[:110] for x in r[3]))
    shutil.copy(SRC+f,W+f); assert open(SRC+f).read()==open(W+f).read()
print('END')
