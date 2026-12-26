import subprocess,re,shutil,json,os,filecmp
T='/home/user/maps-architecture/plat/packages/layout/'; MM='/home/user/maps-scratch/batch/mirror-check1'; W=MM+'/packages/layout/'; C='/home/user/maps-scratch/batch/check-1/'
p='src/siting/rounded.ts'; s=open(T+p).read()
a="    if (Math.abs(land - opts.wantNodes) > miss) break;\n"
b="    if (Math.abs(land - opts.wantNodes) > miss && !(over === 1 && steps[0] === 1)) break;\n    if (over === 1) over = 2; else if (over === 0 && land > opts.wantNodes && miss === Infinity) over = 1;\n    else if (over === 2) break;\n"
assert s.count(a)==1
n=s.replace(a,b).replace("  let miss = Infinity;\n","  let miss = Infinity;\n  let over = 0;\n",1); assert 'let over' in n
open(W+p,'w').write(n)
fs=['packages/layout/test/siting/'+x+'.test.ts' for x in ('clear','shore','rounded','levelset','one-selection','stage-edge')]
for seed in ['779804154','1','2','3','4','5']:
    j=C+'mut2.json'; env=dict(os.environ,PATH='/root/.local/bin:/opt/node24/bin:'+os.environ['PATH'],PLAT_FUZZ_SEED=seed)
    subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=json','--outputFile='+j]+(fs if seed=='779804154' else fs[:1]),cwd=MM,env=env,capture_output=True)
    r=json.load(open(j)); print(seed,r['numFailedTests'],'of',r['numTotalTests'],[(x['title'][:90],re.sub(r'\x1b\[[0-9;]*m','',x['failureMessages'][0])[:260]) for t in r['testResults'] for x in t['assertionResults'] if x['status']=='failed'],flush=True)
shutil.copyfile(T+p,W+p); assert filecmp.cmp(T+p,W+p,False)
