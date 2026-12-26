import subprocess,shutil,filecmp,re,sys
M='/home/user/maps-scratch/waves/selfcheck-build-M0-b-03-fix-s16/plat'; T='/home/user/maps-architecture/plat'
F='packages/layout/src/infill/plan/write.ts'; D='/home/user/maps-scratch/waves/b03-s16-work'
H='handOn(r, { widths, live }, sc);'
MU={
'W3c':(H,'handOn(r, { widths, live: [] }, sc);'),
'W5c':(H,'handOn(r, { widths, live }, {});'),
'W3d':(H,'handOn(r, job.ctx, sc);'),
'W3e':(H,'handOn(r, { widths, live }, sc); live.push(...r.minted);'),
'W5e':(H,'handOn(r, { widths, live }, sc); handOn(r, { widths: new Map(), live: [] }, sc);'),
'W4c':(H,'handOn(r, { widths: new Map(), live }, sc);'),
'W18':('if (r.ok) enter(job, r.value);','if (r.ok) results.set(job.district, r);'),
'W18s':('if (r.ok) enter(job, r.value);','if (r.ok) { const was = shared.seams; enter(job, r.value); shared.seams = was; }'),
'W18w':('if (r.ok) enter(job, r.value);','if (r.ok) { enter(job, { ...r.value, ways: [] }); results.set(job.district, r); }'),
'E1':('        enter(job, r);','        { const was = shared.seams; enter(job, r); shared.seams = was; }'),
'E2':('        enter(job, r);','        enter(job, { ...r, ways: [] }); results.set(job.district, ok(r));'),
}
hand=['packages/layout/test/infill/plan/commit.test.ts']
def run(name,files,extra=[]):
    r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1',*files,*extra],cwd=M,capture_output=True,text=True,timeout=1500)
    open(f'{D}/mut/{name}.log','w').write(r.stdout+r.stderr)
    red=sorted(set(re.findall(r'FAIL .*? > (.*)',re.sub(r'\x1b\[[0-9;]*m','',r.stdout+r.stderr))))
    return r.returncode,red
which=sys.argv[1]; ids=sys.argv[2].split(',')
for i in ids:
    if i!='base':
        s=open(f'{T}/{F}').read(); a,b=MU[i]; assert s.count(a)==1,(i,s.count(a)); open(f'{M}/{F}','w').write(s.replace(a,b))
    if which=='hand': rc,red=run(f'{i}.hand',hand,['-t','hands on'])
    else: rc,red=run(f'{i}.town',['bench/test/plan-first/written-integrated.test.ts'],['-t','seed (1|4)$'])
    shutil.copy2(f'{T}/{F}',f'{M}/{F}'); assert filecmp.cmp(f'{T}/{F}',f'{M}/{F}',False)
    open(f'{D}/mut/results.txt','a').write(f'{i} {which} rc={rc} {red}\n')
