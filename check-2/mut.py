import subprocess,sys,re,filecmp,shutil,json,os
T='/home/user/maps-architecture/plat/packages/layout/'; MM='/home/user/maps-scratch/batch/mirror-check2'; W=MM+'/packages/layout/'; C='/home/user/maps-scratch/batch/check-2/'
S='src/siting/'
M={
 'base':(S+'gates.ts','',''),
 # gate moves in the gates list but the destination keeps the old point / gate moves farther than nearest
 'nomove':(S+'slice.ts','if (!nearShore(lattice, g.at, GATE_CLEAR_CM)) {','if (g.ordinal >= 0) {'),
 'step5':(S+'gates.ts','for (let s = 1; s < Math.max(inward, outward); s += 1) {','for (let s = 5; s < Math.max(inward, outward); s += 5) {'),
 'keepsoff':(S+'slice.ts','const at = clearPoint(lattice, g, (p) => moved(p) !== null);','const at = clearPoint(lattice, g, () => true);'),
 'wet':(S+'gates.ts',' && !inWater(lattice, p) && keeps(p)',' && keeps(p)'),
 'outline':(S+'slice.ts','set = { ...set, outline: moved(at) as LatticePoint[] };',''),
 'noclear':(S+'slice.ts','keepClear: reservedRings(lattice), round','keepClear: [], round'),
 'nohold':(S+'rounded.ts','if (keep?.[i] === 1) return 1;',''),
 'nodown':(S+'levelset.ts','if (ne !== -1 && nw !== -1) tri(i, ne, nw);','@down'),
 'gap0':(S+'levelset.ts','const reach = CLEAR_CM + 1;\n  for (const ring of clear) {','const reach = -1;\n  for (const ring of clear) {'),
 'nocourse':('src/enceinte/commit.ts','if (laid !== null) {','if (laid !== null && process.env.NEVER === "1") {'),
 'oldslice':('src/enceinte/commit.ts','return { laid: { slice: moved.value,','return { laid: { slice,'),
 'rolefar':(S+'bank.ts',"roles[r.face].role = 'far';","void r;"),
 'clear26':(S+'gates.ts','GATE_CLEAR_CM = LATTICE.attractCm + 1;','GATE_CLEAR_CM = LATTICE.attractCm;'),
 'cap1':(S+'levelset.ts','for (const v of [p, q, r]) if (interior[v] === 1) selected[v] = 1;','for (const v of [p, q, r]) if (interior[v] === 1 && selected[v] !== 1 && (clear as any).n !== field) { selected[v] = 1; (clear as any).n = field; }'),
}
env=dict(os.environ,PATH='/root/.local/bin:/opt/node24/bin:'+os.environ['PATH'],PLAT_FUZZ_SEED='779804154')
for m in sys.argv[1:]:
    p,a,b=M[m]; s=open(T+p).read()
    if b=='@down':
        h=s.index('function clearNodes'); k=s.index(a,h); n=s[:k]+s[k+len(a):]; open(W+p,'w').write(n)
    elif a:
        if s.count(a)!=1: print('##',m,'BAD',s.count(a)); continue
        open(W+p,'w').write(s.replace(a,b))
    j=C+f'mut-{m}.json'
    subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=json','--outputFile='+j,'packages/layout/test/siting/shore.test.ts','packages/layout/test/siting/clear.test.ts'],cwd=MM,env=env,capture_output=True)
    shutil.copyfile(T+p,W+p); assert filecmp.cmp(T+p,W+p,False)
    r=json.load(open(j))
    print('##',m,r['numFailedTests'],'of',r['numTotalTests'])
    for t in r['testResults']:
        for x in t['assertionResults']:
            if x['status']=='failed':
                e=re.sub(r'\x1b\[[0-9;]*m','',x['failureMessages'][0]); at=re.search(r'(shore|clear)\.test\.ts:(\d+)',e)
                print('  ',x['title'][:80],'|',e.split('\n')[0][:110],'|',at.group(0) if at else '')
    sys.stdout.flush()
