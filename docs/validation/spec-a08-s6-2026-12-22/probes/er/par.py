import sys,subprocess,threading,queue
q=queue.Queue(); [q.put(l) for l in sys.stdin.read().split('\n') if l.strip()]
def w():
    while True:
        try: l=q.get_nowait()
        except queue.Empty: return
        r=subprocess.run(l,shell=True,capture_output=True,text=True); print(l[:90],'|',r.stdout.strip()[-200:],r.stderr[-300:],flush=True)
th=[threading.Thread(target=w) for _ in range(3)]; [t.start() for t in th]; [t.join() for t in th]
