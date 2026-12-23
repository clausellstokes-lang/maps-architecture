import subprocess,sys,threading,queue
out,shape,W=sys.argv[1],sys.argv[2],int(sys.argv[3]); tasks=sys.argv[4:]
if tasks==['all']: tasks=[f'{f}:{s}' for s in range(1,41) for f in('relief-60','relief-3000')]
q=queue.Queue(); [q.put(t) for t in tasks]
def w():
    while True:
        try: t=q.get_nowait()
        except queue.Empty: return
        r=subprocess.run(['node','probe/bench.mjs',out,shape,t],capture_output=True,text=True); print(r.stdout.strip(),r.stderr[-300:],flush=True)
th=[threading.Thread(target=w) for _ in range(W)]; [t.start() for t in th]; [t.join() for t in th]
