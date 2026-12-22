import subprocess,threading,queue,os,sys
W='/home/user/maps-scratch/seam'; os.makedirs(W,exist_ok=True); q=queue.Queue()
for f in open('/home/user/maps-scratch/seamfiles.txt').read().split(): q.put(f)
def run(f,shape):
    o=f"{W}/{f.replace('/','_')}.{shape}.json"
    if os.path.exists(o): return
    e={**os.environ,'PLAT_FUZZ_RUNS':'1000','PLAT_FUZZ_SEED':'8611'}
    if shape!='base': e['B2']=shape
    try: r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=json','--outputFile='+o,f],env=e,capture_output=True,text=True,timeout=900); print(shape,f,r.returncode,flush=True)
    except subprocess.TimeoutExpired: open(o,'w').write('"timeout"'); print(shape,f,'TIMEOUT',flush=True)
def w():
    while True:
        try: f=q.get_nowait()
        except queue.Empty: return
        run(f,'fin')
th=[threading.Thread(target=w) for _ in range(3)]; [t.start() for t in th]; [t.join() for t in th]
