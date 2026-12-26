import json,os,sys,math
S='/home/user/maps-scratch/waves/build-M0-c-05-fix-s10/'
P=lambda t:[tuple(map(int,q.split(','))) for q in t.split()]
for A in sys.argv[1:]:
    n=0;bad=[];tw=0
    for f in sorted(os.listdir(S+'c-'+A)):
        if not f.endswith('.json'): continue
        x=json.load(open(S+'c-'+A+'/'+f)); tw+=1
        if 'error' in x: print(f,x['error']); continue
        at={}
        for w,rs in x['lines'].items():
            for r in rs:
                p=P(r)
                for i,q in enumerate(p):
                    for z in (p[i-1:i]+p[i+1:i+2]): at.setdefault(q,[]).append((w,math.degrees(math.atan2(z[1]-q[1],z[0]-q[0]))))
        for j in x['junctions']:
            if j[1]!='X' or ',' not in j[3]: continue
            a=at.get(P(j[3])[0],[]); n+=1
            m=min([abs((u[1]-v[1]+180)%360-180) for i,u in enumerate(a) for v in a[i+1:] if u[0]!=v[0]] or [999])
            if m<30: bad.append((f[:-5],j[0],j[2],round(m,1)))
    print(A,tw,'towns',n,'X; under 30 degrees:',len(bad),'under 29:',[b for b in bad if b[3]<29])
