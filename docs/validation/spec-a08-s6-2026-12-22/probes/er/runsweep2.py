import sys,subprocess,threading,queue
SH=sys.argv[1] if len(sys.argv)>1 else 'base'; q=queue.Queue(); SE=['fam','1186406395','8611','4021','7717','90210','11','12','13','14','15','16']
for s in SE: q.put(('buffer',s,'1000'))
for s in SE: q.put(('offsetFace',s,'1000'))
for s in ['1368891952','8611','4021','7717','90210','11','12','13','14','15','16','17']: q.put(('prop',s,'300'))
def w():
    while True:
        try: a=q.get_nowait()
        except queue.Empty: return
        r=subprocess.run(['node','probe-sweep.mjs',*a,SH],capture_output=True,text=True,cwd='packages/testkit'); print(r.stdout.strip(),r.stderr[-300:],flush=True)
th=[threading.Thread(target=w) for _ in range(3)]; [t.start() for t in th]; [t.join() for t in th]
