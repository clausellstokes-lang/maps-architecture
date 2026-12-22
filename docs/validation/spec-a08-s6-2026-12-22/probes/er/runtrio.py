import subprocess,threading,queue,time,os,sys
while os.path.exists('/proc/'+sys.argv[1]): time.sleep(3)
q=queue.Queue()
for s in (8611,4021,7717,90210):
    for op in ('buffer','offsetFace','union','intersection','difference','xor','insetRing'): q.put((op,s))
def w():
    while True:
        try: op,s=q.get_nowait()
        except queue.Empty: return
        r=subprocess.run(['node','probe-trio.mjs','/home/user/maps-scratch/trio',op,str(s),'1000'],capture_output=True,text=True,cwd='packages/testkit'); print(r.stdout.strip(),r.stderr[-400:],flush=True)
th=[threading.Thread(target=w) for _ in range(3)]; [t.start() for t in th]; [t.join() for t in th]; print('ALL DONE')
