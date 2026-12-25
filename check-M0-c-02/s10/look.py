import json, math, sys
D='/home/user/maps-scratch/waves/check-M0-c-02/s10/dump/'
def dist(a,b): return math.hypot(a['x']-b['x'],a['y']-b['y'])
def segd(p,a,b):
    dx=b['x']-a['x']; dy=b['y']-a['y']; l2=dx*dx+dy*dy
    t=0 if l2==0 else max(0,min(1,((p['x']-a['x'])*dx+(p['y']-a['y'])*dy)/l2))
    return math.hypot(a['x']+t*dx-p['x'],a['y']+t*dy-p['y'])
def ringd(p,r): return min(segd(p,r[i],r[(i+1)%len(r)]) for i in range(len(r)))
def turn(a,b,c):
    ux=b['x']-a['x'];uy=b['y']-a['y'];vx=c['x']-b['x'];vy=c['y']-b['y']
    return math.degrees(math.atan2(ux*vy-uy*vx,ux*vx+uy*vy))
def inside(r,q):
    c=False; j=len(r)-1
    for i in range(len(r)):
        if (r[i]['y']>q['y'])!=(r[j]['y']>q['y']) and q['x']<(r[j]['x']-r[i]['x'])*(q['y']-r[i]['y'])/(r[j]['y']-r[i]['y'])+r[i]['x']: c=not c
        j=i
    return c
def load(n): return json.load(open(D+n+'.json'))
def around(n, at, k=4):
    r=load(n); w=r['wall']; e=r['edge']; N=len(w)
    z=min(range(N), key=lambda i: dist(w[i],at))
    print('--',n,'wall vertex',z,'of',N,'at',w[z])
    gs={(g['x'],g['y']) for g in r['gatesAt']}
    line={(q['x'],q['y']) for q in r['line']}
    for i in range(z-k,z+k+1):
        a=w[(i-1)%N]; b=w[i%N]; c=w[(i+1)%N]
        print('   v%3d (%7d,%7d) turn %7.1f  side-after %6.1f m  to-edge %6.1f m  %s%s' % (i%N,b['x'],b['y'],turn(a,b,c),dist(b,c)/100,ringd(b,e)/100,'GATE ' if (b['x'],b['y']) in gs else '','' if (b['x'],b['y']) in line else 'inserted'))
    # the edge's own turning near there: the edge's vertices within 120 m of the place, summed turn, and its greatest single turn
    M=len(e); ez=min(range(M), key=lambda i: dist(e[i],at))
    acc=0; out=[]
    for d in (-1,1):
        i=ez; run=0
        while run<12000:
            j=(i+d)%M; run+=dist(e[i],e[j]); i=j
            out.append((run*d, turn(e[(i-1)%M],e[i],e[(i+1)%M])))
    out.sort()
    print('   the edge within 120 m of the nearest edge point (arc m: turn at that vertex):', ' '.join('%d:%.1f'%(a/100,t) for a,t in out if abs(t)>=3))
    print('   edge turning summed over -120..120 m: %.1f; over -70..70: %.1f; over -35..35: %.1f' % (sum(t for a,t in out), sum(t for a,t in out if abs(a)<=7000), sum(t for a,t in out if abs(a)<=3500)))
    return r
if __name__=='__main__':
    pass
