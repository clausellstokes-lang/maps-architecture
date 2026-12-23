# met.py <jsonl>... [-v]: the finished walls: corners, turning, gates and water gates outward over 70 m arms, streets off gate, ground, fallbacks
import json,sys,math,statistics as st,bisect
sys.path.insert(0,'/home/user/maps-architecture/docs/validation/wall-shape-2026-12-23')
from measure import measure,wrap,area
A={}
def ringat(r):
    n=len(r); cum=[0]
    for i in range(n): cum.append(cum[-1]+math.dist(r[i],r[(i+1)%n]))
    L=cum[-1]
    def at(s):
        u=s%L; i=min(n-1,bisect.bisect_right(cum,u)-1); d=cum[i+1]-cum[i]; f=(u-cum[i])/d if d else 0; a,b=r[i],r[(i+1)%n]; return (a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1]))
    return cum,L,at
hd=lambda a,b: math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))
V='-v' in sys.argv
for fn in [a for a in sys.argv[1:] if a[0]!='-']:
    for l in open(fn):
        d=json.loads(l); key=(d['kind'],d.get('tag',''),fn.split('/')[-1][:-6])
        a=A.setdefault(key,dict(t=0,bad=[],w=0,o60=0,tip=[],turn=[],hull=[],g=0,go=0,gm=[],wg=0,wgo=0,wgm=[],off=0,fb=[],held=[],halv=0,up=[],fall=[],fe=[],cr=[],ce=[],bk=[],be=[],seg=[],s3=[],s5=[],verts=0,km=0,mv=[],off_t=[])); a['t']+=1
        if 'walls' not in d or d['log'] or d.get('thrown'): a['bad'].append((d['seed'],(d.get('thrown') or str(d.get('log')))[:150]))
        if 'walls' not in d: continue
        a['s3'].append(d['ms'].get('S3',0)); a['s5'].append(d['ms'].get('S5',0))
        for q in d.get('nud') or []:
            ok=[x for x in q['d'] if 'n' in x]; a.setdefault('nd',[]).append((d['seed'],sum(x['far'] for x in ok),sum(x['n'] for x in ok),max([x['max'] for x in ok],default=0),len(q['d'])-len(ok),q.get('ms',0)))
        for c in d.get('clog') or []:
            if c.get('why') or c.get('refused'): a['fb'].append((d['seed'],c.get('stage'),c.get('why') or c.get('refused')))
            if c.get('held'): a['held'].append((d['seed'],c['stage'],c['held']))
            a['halv']+=c.get('halved') or 0; a['mv']+=c.get('moved') or []
            g=c.get('ground')
            if 0: a['up'].append(g['up']); a['fall'].append(g['fall']); a['fe'].append(g['fallEdge']); a['cr'].append(g['crest']); a['ce'].append(g['crestEdge']); a['bk'].append(g['bank']); a['be'].append(g['bankEdge'])
        for w in d['walls']:
            r=[(x/100,y/100) for x,y in w['ring']]
            if area(r)<0: r=r[::-1]
            m=measure(r,[(x/100,y/100) for x,y in w['main']]); a['w']+=1; a['o60']+=m['o60']; a['tip'].append(m['tip']); a['turn'].append(m['turn25']); a['hull'].append(m['hull']); a['off']+=w['off']; a['seg'].append(m['seg50']); a['verts']+=m['verts']; a['km']+=m['m']/1000
            if w.get('ge'): g,e=w['g'],w['ge']; a['up'].append(g[0]-e[0]); a['fall'].append(g[1]); a['fe'].append(e[1]); a['cr'].append(g[2]); a['ce'].append(e[2]); a['bk'].append(g[3]); a['be'].append(e[3])
            if w['off']: a['off_t'].append((d['seed'],w['stage'],w['off']))
            cum,L,at=ringat(r); idx=lambda p:min(range(len(r)),key=lambda i:math.dist(r[i],(p[0]/100,p[1]/100)))
            for p in w['main']:
                i=idx(p); s=cum[i]; t=wrap(hd(r[i],at(s+70))-hd(at(s-70),r[i])); a['g']+=1; a['go']+=t>10; a['gm'].append(t)
                if V and t>10: print(key,d['seed'],'wall',w['stage'],'gate',p,round(t,1))
            for b in w['water']:
                if len(b)!=2: continue
                i,j=idx(b[0]),idx(b[1]); n=len(r); i,j=(i,j) if (i+1)%n==j else (j,i); t=wrap(hd(r[j],at(cum[j]+70))-hd(at(cum[i]-70),r[i])); a['wg']+=1; a['wgo']+=t>10; a['wgm'].append(t)
                if V: print(key,d['seed'],'wall',w['stage'],'WATER gate',round(t,1),'wide',round(math.dist(r[i],r[j])),'adjacent',(i+1)%n==j)
md=lambda x:round(st.median(x),2) if x else None
mn=lambda x:round(sum(x)/len(x),2) if x else None
for k,a in A.items():
    print(' '.join(k),f"| towns {a['t']} bad {len(a['bad'])} walls {a['w']} fallback {len(a['fb'])} | o60 {a['o60']} tip {md(a['tip'])}/{min(a['tip'],default=None)} turn med {md(a['turn'])} max {max(a['turn'],default=None)} hull {md(a['hull'])} | gates {a['g']} out>10 {a['go']} worst {max(a['gm'],default=0):.0f} moved med {md(a['mv']) and md(a['mv'])/100} max {max(a['mv'],default=0)/100:.0f} | water {a['wg']} out>10 {a['wgo']} worst {max(a['wgm'],default=0):.0f} | off gate {a['off']} | side {md(a['seg'])} verts/km {a['verts']/max(a['km'],1e-9):.1f} halved {a['halv']} | up {mn(a['up'])} m fall {mn(a['fe'])}->{mn(a['fall'])} crest {mn(a['ce'])}->{mn(a['cr'])} bank {mn(a['be'])}->{mn(a['bk'])} | S3 {md(a['s3'])} S5 {md(a['s5'])}")
    if a.get('nd'): N=a['nd']; w=max(N,key=lambda x:x[1]/max(1,x[2])); q=max(N,key=lambda x:x[3]); print(f"   nudged edge: beyond 35.6 cm {100*sum(x[1] for x in N)/sum(x[2] for x in N):.2f}% worst wall {100*w[1]/w[2]:.1f}% (seed {w[0]}) farthest {q[3]/100:.1f} m (seed {q[0]}) walls with >5 m {sum(x[3]>500 for x in N)} of {len(N)} refused {sum(x[4] for x in N)} | one laying {sorted(x[5] for x in N)[len(N)//2]} ms, most {max(x[5] for x in N)}")
    if V or '-f' in sys.argv: print('   bad',a['bad']); print('   fallback',a['fb']); print('   held',a['held'][:12]); print('   off',a['off_t'])
