import os,shutil,filecmp
T='/home/user/maps-architecture/plat/'; M='/home/user/maps-scratch/waves/selfcheck-build-M0-a-09-fix-s23/plat/'
for d in ['packages/kernel/src','packages/kernel/test/arr','packages/testkit/test/kernel/arr-bands']:
    a={os.path.relpath(os.path.join(r,f),T+d) for r,_,fs in os.walk(T+d) for f in fs}
    b={os.path.relpath(os.path.join(r,f),M+d) for r,_,fs in os.walk(M+d) for f in fs}
    for f in sorted(b-a):
        if not os.path.basename(f).startswith('zz-'): os.remove(os.path.join(M,d,f)); print('-',f)
    for f in sorted(a):
        x,y=os.path.join(T,d,f),os.path.join(M,d,f)
        if not os.path.exists(y) or not filecmp.cmp(x,y,False):
            os.makedirs(os.path.dirname(y),exist_ok=True); shutil.copy2(x,y); print('>',f)
