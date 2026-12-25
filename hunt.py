#!/usr/bin/env python3
"""The hunt for rare towns (child FR, 2026-12-23). Resumable: a town with a line in results.tsv is not run again.
findings.txt: one line a finding (class, kind, seed, stage run, place or text). summary.txt: counters, rewritten after each turn.
usage: python3 hunt.py        (start by start.sh)"""
import bisect,concurrent.futures as cf,gzip,json,math,os,signal,subprocess,sys,threading,time,collections
S='/home/user/maps-scratch/hunt'; RAW='/home/user/maps-scratch/huntraw'; BENCH='/home/user/maps-scratch/wtH/plat/bench'; NODE='/opt/node24/bin/node'
sys.path.insert(0,S); from measure import measure,wrap,area
CITY=open(S+'/city.tag.txt').read().strip(); OTHER=open(S+'/other.tag.txt').read().strip(); WORKERS=4; LIMIT=1200
lock=threading.Lock()
def turns(lists,n=20):
    """every list in turns of n, so that each kind has results early"""
    at=[0]*len(lists)
    while any(a<len(l) for a,l in zip(at,lists)):
        turn=[]
        for i,l in enumerate(lists): turn+=l[at[i]:at[i]+n]; at[i]+=n
        yield turn
def jobs():
    c=lambda kind,a,b:[('CITY',kind,s,'S6') for s in range(a,b+1)]
    yield from turns([c('flat',41,440),c('river',41,440),c('relief-60',41,240),c('relief-60c',1,200),c('relief-3000',16,100),c('relief-3000c',1,100)])
    yield from turns([[(r,k,s,'S6') for s in range(1,41)] for r in('TOWN','METROPOLIS') for k in('flat','river')])
def s8jobs():
    ok=[r for r in results() if r[0]=='CITY' and r[3]=='S6' and r[4]=='ok']; ok.sort(key=lambda r:(r[1],int(r[2])))
    by=collections.defaultdict(list)
    for i,r in enumerate(ok):
        if i%10==0: by[r[1]].append(('CITY',r[1],int(r[2]),'S8'))
    yield from turns(list(by.values()),4)
def results():
    try: return [l.rstrip('\n').split('\t') for l in open(S+'/results.tsv') if l.count('\t')>=6]
    except FileNotFoundError: return []
def m(p): return [(x/100,y/100) for x,y in p]
def look(d,s8):
    F=[]; C=collections.Counter(); at=lambda p:f'({p[0]:.0f}, {p[1]:.0f})'
    for t in d.get('log') or []: F.append(('refusal',t[:240]))
    if d.get('thrown'): F.append(('refusal','thrown '+str(d['thrown']).replace('\n',' ')[:240]))
    C['refused']=bool(F)
    for st in d.get('stages') or []:
        if st.get('capped'): F.append(('land-short',f"stage {st['k']} asked {st.get('askHa') or 0:.1f} ha holds {st.get('selHa') or 0:.1f}"))
    k=d.get('kk')
    if k: C['roads out']=len(k['gates']); C['bare gates']=sum(g['ha']<.05 for g in k['gates']); C['ha outside']=round(sum(g['ha'] for g in k['gates']),1)
    for c in d.get('clog') or []:
        w=c.get('why') or c.get('refused')
        if w: F.append(('plain-trace',f"wall {c.get('stage')} {w[:160]}"))
    for w in d.get('walls') or []:
        C['walls']+=1
        for o in w.get('offAt') or []: F.append(('street-off-gate',f"wall {w['stage']} {o[0]} at {at((o[2]/100,o[3]/100))}"))
        r=m(w['ring']); r=r if area(r)>0 else r[::-1]; n=len(r); cum=[0]
        for i in range(n): cum.append(cum[-1]+math.dist(r[i],r[(i+1)%n]))
        def on(s):
            u=s%cum[-1]; i=min(n-1,bisect.bisect_right(cum,u)-1); l=cum[i+1]-cum[i]; q=(u-cum[i])/l if l else 0; a,b=r[i],r[(i+1)%n]; return (a[0]+q*(b[0]-a[0]),a[1]+q*(b[1]-a[1]))
        hd=lambda a,b: math.degrees(math.atan2(b[1]-a[1],b[0]-a[0])); G=m(w['main']); C['gates']+=len(G)
        for g in G:
            i=min(range(n),key=lambda i:math.dist(r[i],g)); t=wrap(hd(r[i],on(cum[i]+70))-hd(on(cum[i]-70),r[i]))
            if t>10: F.append(('gate-outward',f"wall {w['stage']} {t:.0f} degrees at {at(g)}"))
        U=[g for i,g in enumerate(G) if g not in G[:i]]
        for i,p in enumerate(U):
            for q in U[:i]:
                if math.dist(p,q)<60: F.append(('twin-gates',f"wall {w['stage']} {math.dist(p,q):.0f} m at {at(p)}"))
        c=measure(r,G)['o60']
        if c: F.append(('wall-corner',f"wall {w['stage']} {c} over 60 degrees"))
    W=[(w['id'],[tuple(p) for p in w['pts']]) for w in d.get('ways') or [] if len(w['pts'])>1]; own={}
    for i,(a,p) in enumerate(W):
        for v in p[1:-1]:
            if v in own and own[v]!=a: F.append(('crossing',f"{own[v]} and {a} pass one point at {at((v[0]/100,v[1]/100))} inside both"))
            own[v]=a
    from shapely.geometry import LineString
    from shapely.strtree import STRtree
    if W:
        L=[LineString(p) for _,p in W]; T=STRtree(L)
        for i,j in T.query(L,predicate='crosses').T:
            if i<j:
                x=L[i].intersection(L[j]); vs=set(W[i][1])|set(W[j][1])
                for q in getattr(x,'geoms',[x]):
                    c=q.coords[0] if q.geom_type in('Point','LineString') else None
                    if c and min(math.dist(c,v) for v in vs)>150: F.append(('crossing',f"{W[i][0]} and {W[j][0]} cross with no vertex at {at((c[0]/100,c[1]/100))}"))
    g=(d.get('six') or {}).get('g')
    if g:
        I=[x['ha'] for x in g['d'] if x['inn']]; D=[x['ha'] for x in g['d'] if x['kind'] in('gate','bridgehead')]; md=lambda v: sorted(v)[len(v)//2]
        C['quarters off the law']=abs(len(I)-g['nd'])>1; C['wards too large']=bool(D and I and md(D)>=md(I)); C['quarters under 1000 m2']=sum(x['ha']<.1 for x in g['d'])
    if s8:
        s=d.get('s8')
        if s:
            from shapely.geometry import Polygon
            from shapely.ops import unary_union
            from shapely.validation import make_valid
            P=lambda q: make_valid(Polygon(m(q)))
            for x in s['refused']: F.append(('refusal',f"S8 {x['district']} {x['code']} {x['detail'][:160]}"))
            B=[(P(b['kerb']),b['how']) for b in s['blocks'] if len(b['kerb'])>2]; T=STRtree([LineString(m(p)) for p in [w['pts'] for w in d['net']]+(s.get('lanes') or []) if len(p)>1]); C['blocks']=len(B)
            for b,how in B:
                if T.query_nearest(b,return_distance=True)[1].min()>15: F.append(('block-no-road',f"{b.area:.0f} m2 at {at(b.representative_point().coords[0])}"))
                if b.area>7000: C['blocks over 7000 m2']+=1
                if how=='unresolved': F.append(('block-uncut',f"unresolved {b.area:.0f} m2 at {at(b.representative_point().coords[0])}"))
            cov=unary_union([b.buffer(8) for b,_ in B])
            for x in d['six']['dis']:
                h=unary_union([P(r) for r in x['rings'] if len(r)>2]).difference(cov).buffer(-4)
                for q in getattr(h,'geoms',[h]):
                    if q.area>1500: F.append(('block-uncut',f"{q.area:.0f} m2 in no block at {at(q.representative_point().coords[0])}"))
    return F,C
def run(job):
    rung,kind,seed,upto=job; tag=CITY if rung=='CITY' else OTHER+(',RUNG=1,HA=58' if rung=='TOWN' else ',RUNG=2,HA=548')
    if upto=='S8': tag=tag.replace('SIX=1','FULL=1')
    out=f'{RAW}/{rung}-{kind}-{seed}-{upto}.jsonl'
    if os.path.exists(out): os.remove(out)
    t=time.time(); err=''
    p=subprocess.Popen([NODE,'--max-old-space-size=3500','--conditions=plat-source','--import','tsx','fr/town.mts',kind,str(seed),'150',out,tag],cwd=BENCH,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,start_new_session=True)
    try: o,_=p.communicate(timeout=LIMIT); err=o[-300:]
    except subprocess.TimeoutExpired: os.killpg(p.pid,signal.SIGKILL); p.communicate(); err='TIMEOUT'
    sec=time.time()-t; F=[]; C=collections.Counter(); st='ok'
    if err=='TIMEOUT': F=[('over-ten-minutes',f'stopped at {LIMIT} s')]; st='timeout'
    elif not os.path.exists(out): F=[('refusal','no record: '+err.replace('\n',' ')[-220:])]; st='norecord'
    else:
        line=open(out).readline()
        try: d=json.loads(line); F,C=look(d,upto=='S8'); st='refused' if C['refused'] else 'ok'
        except Exception as e: F=[('reader-failed',repr(e)[:200])]; st='reader'; d={}
        if sec>600: F.append(('over-ten-minutes',f"{sec:.0f} s: {json.dumps(d.get('ms'))}"))
        if F:
            with gzip.open(out+'.gz','wt') as g: g.write(line)
        os.remove(out)
    with lock:
        with open(S+'/findings.txt','a') as f:
            for c,x in F: f.write(f'{c}\t{rung}\t{kind}\t{seed}\t{upto}\t{x}\n')
        with open(S+'/results.tsv','a') as f: f.write('\t'.join([rung,kind,str(seed),upto,st,f'{sec:.0f}',json.dumps({k:(int(v) if isinstance(v,bool) else v) for k,v in C.items()}),','.join(sorted({c for c,_ in F}))])+'\n')
def summary(note):
    R=results(); G=collections.OrderedDict()
    for r in R: G.setdefault((r[0],r[1],r[3]),[]).append(r)
    with open(S+'/summary.txt.n','w') as f:
        f.write(f"{time.strftime('%Y-%m-%d %H:%MZ',time.gmtime())}  {len(R)} towns  {note}\n")
        for k,v in G.items():
            n=collections.Counter(x[4] for x in v); fi=collections.Counter(c for x in v for c in x[7].split(',') if len(x)>7 and c); s=sorted(int(x[5]) for x in v); t=collections.Counter()
            for x in v:
                for a,b in json.loads(x[6]).items(): t[a]+=b
            f.write(f"\n{' '.join(k)}: {len(v)} towns {dict(n)}; seconds median {s[len(s)//2]}, most {s[-1]}\n  towns with: {dict(fi) or 'nothing'}\n  sums: { {a:round(b,1) for a,b in t.items()} }\n")
    os.replace(S+'/summary.txt.n',S+'/summary.txt')
def go(it,name):
    for i,turn in enumerate(it):
        done={(r[0],r[1],int(r[2]),r[3]) for r in results()}; todo=[j for j in turn if j not in done]
        if todo:
            with cf.ThreadPoolExecutor(WORKERS) as ex: list(ex.map(run,todo))
            summary(f'{name}, turn {i+1}')
if __name__=='__main__':
    os.makedirs(RAW,exist_ok=True); go(jobs(),'S1 to S6'); go(s8jobs(),'S1 to S8'); summary('THE CHAIN IS THROUGH'); open(S+'/chain.done','w').write('done\n')
