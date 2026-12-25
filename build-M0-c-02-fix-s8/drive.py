# drive.py <tree base|after> <list file> <procs>: one process per derivation, resumable; store/<tree>/<id>.json, .err
import sys,subprocess,os,threading,queue
S='/home/user/maps-scratch/waves/build-M0-c-02-fix-s8'
tree,lst,n=sys.argv[1],sys.argv[2],int(sys.argv[3])
q=queue.Queue(); os.makedirs(f'{S}/store/{tree}',exist_ok=True)
for l in open(lst):
    l=l.split()
    if l: q.put(l)
def w():
    while True:
        try: fx,cf,seed,size,last=q.get_nowait()
        except queue.Empty: return
        out=f'{S}/store/{tree}/{fx}_{cf}_{size}_{seed}'+('' if last=='S5' else '_'+last)+'.json'
        if os.path.exists(out): continue
        cap=f'{S}/store/cap' if tree=='base' else f'{S}/store/cap-after'
        r=subprocess.run(['corepack','pnpm','exec','tsx','--conditions=plat-source','derive.ts',fx,cf,seed,size,last,out+'.new',cap+('' if last=='S5' else '-'+last)],cwd=f'{S}/{tree}/plat/packages/layout',capture_output=True,text=True)
        if r.returncode==0 and os.path.exists(out+'.new'): os.rename(out+'.new',out)
        else: open(out[:-5]+'.err','w').write(r.stdout[-3000:]+r.stderr[-3000:])
ts=[threading.Thread(target=w) for _ in range(n)]
[t.start() for t in ts]; [t.join() for t in ts]
