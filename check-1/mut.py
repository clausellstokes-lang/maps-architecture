import subprocess,sys,re,filecmp,shutil,json,os
T='/home/user/maps-architecture/plat/packages/layout/'; MM='/home/user/maps-scratch/batch/mirror-check1'; W=MM+'/packages/layout/'; C='/home/user/maps-scratch/batch/check-1/'
S='src/siting/'
M={
 'baseline':(S+'gates.ts','',''),
 'stay':(S+'slice.ts','    placed.push({ ...g, at });\n  }\n  return { set, gates: placed, stuck: null };','    placed.push(g);\n  }\n  return { set, gates: placed, stuck: null };'),
 'clear26':(S+'gates.ts','GATE_CLEAR_CM = LATTICE.attractCm + 1;','GATE_CLEAR_CM = LATTICE.attractCm;'),
 'farther':(S+'gates.ts','for (let s = 1; s < Math.max(inward, outward); s += 1) {','for (let s = 2; s < Math.max(inward, outward); s += 2) {'),
 'tie':(S+'gates.ts','for (const step of [-s, s]) {','for (const step of [s, -s]) {'),
 'wetok':(S+'gates.ts',' && !inWater(lattice, p) && keeps(p)',' && keeps(p)'),
 'nokeeps':(S+'gates.ts',' && !inWater(lattice, p) && keeps(p)',' && !inWater(lattice, p)'),
 'site':(S+'slice.ts',"ordinal: g.ordinal, at: g.at, bearingCdeg: g.bearingCdeg as GateSite['bearingCdeg'], kind: 'main'","ordinal: g.ordinal, at: (b.gates.find((q) => q?.ordinal === g.ordinal) ?? g).at, bearingCdeg: g.bearingCdeg as GateSite['bearingCdeg'], kind: 'main'"),
 'reopen':(S+'slice.ts','shut.set(stuck.ordinal, [...(shut.get(stuck.ordinal) ?? []), stuck.edge]);','shut.set(stuck.ordinal, []);'),
 'oldback':('src/enceinte/commit.ts','if (r.ok) return told(r, course);','if (r.ok) return told({ ...r, value: { ...r.value, slice } }, course);'),
 'nocourse':('src/enceinte/commit.ts','if (laid !== null) {','if (laid !== null && process.env.NEVER === "1") {'),
 'noclear':(S+'slice.ts','return lattice.costs.reservations.map((r) => r.ring);','return [];'),
 'nodown':(S+'levelset.ts','if (ne !== -1 && nw !== -1) tri(i, ne, nw);\n    }\n  }\n}','}\n  }\n}'),
 'corners':(S+'levelset.ts','if (!within([a, b, c], ring, reach)) return;','if (!within([a, b, c], ring, 0)) return;'),
 'ontop':(S+'levelset.ts','&& T[i] <= t) wantNodes += 1;','&& (T[i] <= t || keep?.[i] === 1)) wantNodes += 1;'),
 'landless':(S+'rounded.ts','if (Math.abs(land - opts.wantNodes) > miss) break;','if (land > opts.wantNodes + 1) break;'),
 'oldrings':('src/fixtures/flat.ts',"const rings = opts.rings ?? 'drawn';","const rings = opts.rings ?? { walls: 2 as const, growth: 1.6 };"),
}
env=dict(os.environ,PATH='/root/.local/bin:/opt/node24/bin:'+os.environ['PATH'],PLAT_FUZZ_SEED='779804154')
for m in sys.argv[1:]:
    p,a,b=M[m]; s=open(T+p).read()
    if m!='baseline':
        assert s.count(a)==1,(m,s.count(a))
        open(W+p,'w').write(s.replace(a,b))
    j=C+f'mut-{m}.json'
    subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=json','--outputFile='+j,'packages/layout/test/siting/shore.test.ts','packages/layout/test/siting/clear.test.ts'],cwd=MM,env=env,capture_output=True)
    shutil.copyfile(T+p,W+p); assert filecmp.cmp(T+p,W+p,False)
    r=json.load(open(j))
    print('##',m,r['numFailedTests'],'of',r['numTotalTests'],[t.get('message','')[:200] for t in r['testResults'] if t['status']!='passed' and not any(x['status']=='failed' for x in t['assertionResults'])])
    for t in r['testResults']:
        for x in t['assertionResults']:
            if x['status']=='failed':
                e=re.sub(r'\x1b\[[0-9;]*m','',x['failureMessages'][0]); at=re.search(r'(shore|clear)\.test\.ts:(\d+)',e)
                print('  ',x['title'][:95],'|',e.split('\n')[0][:120],'|',at.group(0) if at else '')
    sys.stdout.flush()
