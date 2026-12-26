import sys,os,subprocess,shutil,time,threading,queue
sys.path.insert(0,os.path.dirname(__file__)); from mutants import M
TREE='/home/user/maps-architecture/plat'; ROOTS=['/home/user/maps-scratch/waves/selfcheck-build-M0-c-01-fix-s18/plat']+[f'/home/user/maps-scratch/waves/selfcheck-build-M0-c-01-fix-s18/m{i}/plat' for i in (2,3)]
OUT='/home/user/maps-scratch/waves/build-M0-c-01-fix-s18/mut/'
only=set(sys.argv[2:]); n=int(sys.argv[1]); q=queue.Queue()
for m in M:
    if only and m[0] not in only: continue
    if not only and os.path.exists(OUT+m[0]+'.rc'): continue
    q.put(m)
def work(root):
    while True:
        try: id,f,a,b,test,say=q.get_nowait()
        except queue.Empty: return
        p=f'{root}/{f}'; src=open(f'{TREE}/{f}').read()
        if src.count(a)!=1: open(OUT+id+'.rc','w').write(f'BAD {src.count(a)}\n'); print(id,'BAD',src.count(a),flush=True); continue
        open(p,'w').write(src.replace(a,b))
        with open(OUT+id+'.log','w') as log: rc=subprocess.call(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--bail=1',*test],cwd=root,stdout=log,stderr=log,env={**os.environ,'PLAT_FUZZ_RUNS':'10','PLAT_FUZZ_SEED':'779804154'})
        shutil.copyfile(f'{TREE}/{f}',p); assert open(p).read()==src
        fails=[l.strip()[:230] for l in open(OUT+id+'.log') if l.startswith(' FAIL')]
        open(OUT+id+'.rc','w').write(f'{rc}\n'); print(id,'killed' if rc else 'ALIVE','|',say,'|',(fails or [''])[0],flush=True)
ts=[threading.Thread(target=work,args=(r,)) for r in ROOTS[:n]]
[t.start() for t in ts]; [t.join() for t in ts]
