import sys,subprocess,os
D='/home/user/maps-scratch/waves/build-M0-c-04-fix-s17'; MI='/home/user/maps-scratch/waves/selfcheck-build-M0-c-04-fix-s17/plat'; T='/home/user/maps-architecture/plat'
exec(open(D+'/mutants.py').read())
S='packages/layout/src/growth/mainRoads.ts'; os.makedirs(D+'/mut',exist_ok=True)
only=sys.argv[1:]
for m in M:
    n,what,ed,tests=m
    rc=f'{D}/mut/{n}.rc'
    if (only and n not in only) or not ed or (os.path.exists(rc) and not only): continue
    s=open(f'{T}/{S}').read(); ok=True
    for a,b in ed:
        if s.count(a)!=1: print(n,'NO MATCH',s.count(a),a[:80]); ok=False
        s=s.replace(a,b)
    if not ok: continue
    open(f'{MI}/{S}','w').write(s)
    res=''; logs=''
    for t in tests:
        f,_,pat=t.partition(':')
        cmd=['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--bail=1',B+f+'.test.ts']+(['-t',pat] if pat else [])
        p=subprocess.run(cmd,cwd=MI,capture_output=True,text=True); o=p.stdout+p.stderr; logs+=o
        if p.returncode!=0:
            x=[l.strip() for l in o.split('\n') if '×' in l][:1]; e=[l.strip() for l in o.split('\n') if 'Error:' in l][:1]
            res=f'RED {f}: {x} {e}'; break
    else: res='SURVIVED '+' '.join(tests)
    open(f'{D}/mut/{n}.log','w').write(logs); open(rc,'w').write(res)
    print(n,what,'|',res[:260],flush=True)
    subprocess.run(['cp',f'{T}/{S}',f'{MI}/{S}']); assert subprocess.run(['cmp','-s',f'{T}/{S}',f'{MI}/{S}']).returncode==0
