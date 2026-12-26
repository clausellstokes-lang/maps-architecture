import subprocess,filecmp,shutil,os,re,sys
S='/home/user/maps-scratch/waves/selfcheck-build-M0-a-13-fix-s4/plat'; T='/home/user/maps-architecture/plat'; O='/home/user/maps-scratch/waves/build-M0-a-13-fix-s4/mut'
F='packages/kernel/src/warp/warp.ts'
R="  return rows(g).some((r) => other.includes(r));\n"
LV="  if (p.halfEdges.level[h >> 1] !== m) return false;\n"
FL=".filter((r) => R.level[r] === m).map((r) => `${R.kind[r]}/${R.entity[r]}/${R.ordinal[r]}`)"
B="view.moving(v) || view.moving(route.a) || view.moving(route.b)"
SH="const shallow = Math.abs(ux) >= Math.abs(uy);"
M={
'L1-identical':(R,"  return rows(g).sort().join(';') === rows(h).sort().join(';') && other.length >= 0;\n"),
'L1-anylevel-pair':(R,"  return rows(g).length + other.length >= 0;\n"),
'L1-entity':(FL,".filter((r) => R.level[r] === m).map((r) => `${R.entity[r]}`)"),
'L1-rows-any-level':(FL,".map((r) => `${R.kind[r]}/${R.entity[r]}/${R.ordinal[r]}`)"),
'L1-subset':(R,"  return rows(g).every((r) => other.includes(r));\n"),
'L2-true':(SH,"const shallow = true;"),
'L2-inverted':(SH,"const shallow = Math.abs(ux) < Math.abs(uy);"),
'L2-false':(SH,"const shallow = false;"),
'L3-mover-only':(B,"view.moving(v)"),
'L3-no-a':(B,"view.moving(v) || view.moving(route.b)"),
'L3-no-b':(B,"view.moving(v) || view.moving(route.a)"),
'L3-no-v':(B,"view.moving(route.a) || view.moving(route.b)"),
}
src=open(f'{T}/{F}').read()
def run(name,args,env={}):
    log=f'{O}/{name}.log'
    with open(log,'w') as f: rc=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1',*args],cwd=S,stdout=f,stderr=subprocess.STDOUT,env={**os.environ,'NO_COLOR':'1','PLAT_FUZZ_SEED':'20261225',**env}).returncode
    open(f'{O}/{name}.rc','w').write(str(rc)); t=open(log).read()
    return rc, re.search(r'Tests .*',t).group(0) if re.search(r'Tests .*',t) else '?', sorted(set(re.findall(r'^\s+× (.*?)(?: \d+m?s)?$',t,re.M)))
for n,(a,b) in M.items():
    if sys.argv[1:] and n not in sys.argv[1:]: continue
    if os.path.exists(f'{O}/{n}.bail.rc'): continue
    assert src.count(a)==1,n
    open(f'{S}/{F}','w').write(src.replace(a,b))
    all_=run(n+'.fixtures',['packages/kernel/test/warp/fixtures.test.ts'])
    fz=run(n+'.found',['packages/kernel/test/warp/bfuzz.test.ts','-t','a found case'])
    bail=run(n+'.bail',['--bail=1','packages/kernel/test/warp/'])
    shutil.copy2(f'{T}/{F}',f'{S}/{F}'); assert filecmp.cmp(f'{T}/{F}',f'{S}/{F}',shallow=False)
    print(n,'| bail',bail[0],bail[1],'| fixtures',all_[1],'| found',fz[1],flush=True)
    for x in all_[2]+fz[2]: print('     x',x[:170],flush=True)
b=run('tree.bail',['--bail=1','packages/kernel/test/warp/']); print('tree',b,flush=True)
open(f'{O}/done','w').write('')
