import json,os,sys
E=open('/home/user/maps-scratch/l5/exc.name').read().strip(); F='/home/user/maps-architecture/docs/validation/spec-c02-s9-2026-12-22/line5/fixtures/'
def crop(n,k,out):
    d=json.loads(open(f'/home/user/maps-scratch/l5/{E}/{n}').read().strip().split('\n')[k-1]); t=d['terrain']; C=t['cellCm']; M=30000
    xs=[p['x'] for p in d['edge']];ys=[p['y'] for p in d['edge']]
    c0=max(0,int((min(xs)-M-t['originX'])//C)); c1=min(t['cols'],int((max(xs)+M-t['originX'])//C)+1); r0=max(0,int((min(ys)-M-t['originY'])//C)); r1=min(t['rows'],int((max(ys)+M-t['originY'])//C)+1)
    ins=lambda p:min(xs)-M<=p['x']<=max(xs)+M and min(ys)-M<=p['y']<=max(ys)+M
    ways=[]
    for w in d['ways']:
        run=[]
        for i,p in enumerate(w):
            if ins(p) or (i and ins(w[i-1])) or (i+1<len(w) and ins(w[i+1])): run.append(p)
            elif run: ways.append(run);run=[]
        if run: ways.append(run)
    d['ways']=ways; d['nearPts']=[p for p in d['nearPts'] if ins(p)]
    ox,oy=t['originX']+c0*C,t['originY']+r0*C; cols=c1-c0; rows=r1-r0; kk=14000//C+1; keep=set(); L=d['edge']
    for i,a in enumerate(L):
        b=L[(i+1)%len(L)]; m=int(max(abs(a['x']-b['x']),abs(a['y']-b['y']))//C)+2
        for q in range(m): keep.add((int((a['x']+(b['x']-a['x'])*q/m-ox)//C),int((a['y']+(b['y']-a['y'])*q/m-oy)//C)))
    K=set((c+x,r+y) for c,r in keep for x in range(-kk,kk+1) for y in range(-kk,kk+1) if x*x+y*y<=kk*kk)
    d['terrain']={'cellCm':C,'cols':cols,'rows':rows,'originX':ox,'originY':oy,'heightCm':[t['heightCm'][(r+r0)*t['cols']+c+c0] if (c,r) in K else 0 for r in range(rows) for c in range(cols)]}
    json.dump(d,open(F+out,'w'),separators=(',',':')); print(out,os.path.getsize(F+out)//1024,'KB')
crop(sys.argv[1],int(sys.argv[2]),sys.argv[3])
