import json,sys,math
for l in open('/home/user/maps-scratch/waves/s24/geo.jsonl'):
    r=json.loads(l)
    if len(sys.argv)>1 and not any(a in r['key'] for a in sys.argv[1:]): continue
    V=r['arena']['verts'];E=r['arena']['edges'];n=r['level']
    print('=====',r['key'],'level',n,r['cls'],'closed',r['closed'],'cert:',r['cert'][:200])
    P=r['dec']['points']
    for run in r['dec']['runs']:
        vs=run['vertices']; segs=list(zip(vs,vs[1:]))+([(vs[-1],vs[0])] if run['closed'] else [])
        for a,b in segs:
            (ax,ay),(bx,by)=P[a],P[b];L=math.hypot(bx-ax,by-ay)
            if L==0: continue
            ux,uy=(bx-ax)/L,(by-ay)/L
            f=lambda v:((V[v][0]-ax)*ux+(V[v][1]-ay)*uy,(V[v][0]-ax)*-uy+(V[v][1]-ay)*ux)
            print(f'-- seg {P[a]} -> {P[b]} len {L:.1f}  (t along, o left)')
            def dband(t0,o0,t1,o1):
                best=1e9
                for k in range(401):
                    t=t0+(t1-t0)*k/400;o=o0+(o1-o0)*k/400
                    best=min(best,math.hypot(max(0,-t,t-L),o))
                return best
            for i,(u,w,lv) in enumerate(E):
                a0,b0=f(u),f(w)
                if dband(*a0,*b0)<100:
                    x=''
                    if a0[1]*b0[1]<0: x=f'cross t={a0[0]+(b0[0]-a0[0])*a0[1]/(a0[1]-b0[1]):.1f}'
                    print(f'  e{i} L{lv} v{u}{V[u][:3]}({a0[0]:.0f},{a0[1]:.1f}) - v{w}{V[w][:3]}({b0[0]:.0f},{b0[1]:.1f}) {x}')
