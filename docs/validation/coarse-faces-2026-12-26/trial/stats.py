"""stats.py <dir of both.ts records> [out.json]: the bars of S12, before the close and after it"""
import json,re,os,sys,collections
sys.path.insert(0,'/home/user/maps-scratch/waves/trial-s12'); T='/home/user/maps-scratch/waves/trial-s12/'
import far as FAR
from pairs import ends
D=sys.argv[1]
L=lambda f:[x for x in open(T+f).read().split('\n') if x]
FN=lambda n:re.sub('[^A-Za-z0-9]+','-',n)
S={'gx425':L('all.txt'),'coarse135':L('coarse.txt'),'t300':L('t300.txt'),'s11':[f'flat {i}' for i in list(range(1,61))+[149]]+[f'river {i}' for i in range(1,41)]+[f'relief60 {i}' for i in range(1,31)]+[f'plain {i}' for i in range(1,25)]+['plain 43']+[f'ha900 {i}' for i in range(1,11)]+[f'small {i}' for i in range(1,11)]}
S['all']=L('union.txt')
K=['shared','arm','stand','to','turn','touch','stubW','stub12','tailW','tail12','open5','open10','falseX','noLine']; N=['beside5','beside10','dead','streets','T','km']
R={}
def row(n):
    d=json.load(open(D+'/'+FN(n)+'.json')); r={'name':n}
    if 'error' in d: r['error']=d['error'][:200]; return r
    b=d['before']; bl=b.get('lines') or d['lines']; r['closed']=d['closed']; r['same']=b['record']==d['record']; r['bugs']=d['bugs']; r['ms5']=d.get('ms5'); r['msClose']=d.get('msClose'); r['join']=d.get('joinOnly')
    n2=lambda F:{**{k:len(F[k]) for k in K},**{k:F[k] for k in N}}
    r['fa'],r['fb']=n2(b['faults']),n2(d['faults']); r['refused']=d['refused']; r['refusedBefore']=b.get('refused',d['refused'])
    cu=d['cut'][0] if d['cut'] else None
    r['laid']=[[l['how'],l['way'],round(l['lengthCm']),l.get('pass'),l.get('far'),l['ends'],l.get('parts'),l.get('meets')] for l in cu['laid']] if cu else []
    r['ended']=cu.get('ended',[]) if cu else []; r['left']=cu['left'] if cu else []; r['farLeft']=cu.get('far',[]) if cu else []; r['cr']=cu['refused'] if cu else {}
    e=lambda l:(lambda E:(len(E),sum(1 for x in E if collections.Counter(y[2] for y in E)[x[2]]>1)))(ends(l))
    r['stub']=(e(bl),e(d['lines']) if bl!=d['lines'] else e(bl))
    if 'band' in d:
        lim=sum(d['band']); top=d['band'][1]; r['lim']=lim; r['top']=top
        r['faces']=[x['ha'] for x in d['faces'] if x['inside'] and x['ha']>lim]; r['facesTop']=[x['ha'] for x in d['faces'] if x['inside']]; r['out']=[(x['ha'],x['at']) for x in d['faces'] if not x['inside'] and x['ha']>lim]
        q=[x[1] for x in d['quarters'] if x[2]]; r['q']=max(q) if q else None; r['nq']=len(d['quarters'])
        if d['dump']['wall']:
            a=FAR.pieces(d,bl); c=FAR.pieces(d,d['lines']) if bl!=d['lines'] else a; r['far']=(a,c)
    r['noS6']=d.get('noS6')
    return r
C=T+'rows-'+os.path.basename(D.rstrip('/'))+'.json'
R=json.load(open(C)) if os.path.exists(C) else {}
for n in S['all']:
    if n not in R and os.path.exists(D+'/'+FN(n)+'.json'): R[n]=row(n)
json.dump(R,open(C,'w'))
O={}
for s,l in S.items():
    q=[R[n] for n in l if n in R]; e=[r for r in q if 'error' in r]; q=[r for r in q if 'error' not in r]; o=O[s]={'asked':len(l),'run':len(q),'errors':[(r['name'],r['error']) for r in e]}
    mv=[r for r in q if not r['same']]; o['moved']=len(mv); o['closed']=sum(r['closed'] for r in q)
    o['bugs']=[(r['name'],r['bugs']) for r in q if r['bugs']]
    for k in K+N: o[k]=(round(sum(r['fa'][k] for r in q),1),round(sum(r['fb'][k] for r in q),1),sum(r['fa'][k]>0 for r in q),sum(r['fb'][k]>0 for r in q))
    laid=[(r['name'],x) for r in q for x in r['laid']]
    o['joins']=sum(x[0]=='join' for _,x in laid); o['joinTowns']=len({n for n,x in laid if x[0]=='join'}); co=[(n,x) for n,x in laid if x[0]!='join' and not x[4]]; fa=[(n,x) for n,x in laid if x[4]]
    o['cuts']=(len(co),sum(x[0]=='end' for _,x in co),collections.Counter(x[3] for _,x in co),round(sum(x[2] for _,x in co)/1e5,2),max([x[2]/100 for _,x in co] or [0]),len({n for n,_ in co}))
    o['farStreets']=(len(fa),collections.Counter(x[3] for _,x in fa),round(sum(x[2] for _,x in fa)/1e5,2),len({n for n,_ in fa}))
    o['joinKm']=round(sum(x[2] for _,x in laid if x[0]=='join')/1e5,3)
    o['ended']=(sum(len(r['ended']) for r in q),sum(bool(r['ended']) for r in q)); o['stub8c']=tuple(sum(r['stub'][i][j] for r in q) for i in (0,1) for j in (0,1)); o['stubTowns']=tuple(sum(r['stub'][i][j]>0 for r in q) for i in (0,1) for j in (0,1))
    j=[r['join'] for r in q if r['join']]; o['coarseBefore']=sum(x[0] for x in j); o['coarseAfterJoin']=sum(x[1] for x in j); o['coarseTowns']=sum(x[0]>0 for x in j)
    o['coarseS6']=[(r['name'],r['faces']) for r in q if r.get('faces')]; o['twice']=[(r['name'],x) for r in q for x in r.get('faces',[]) if x>2*r['top']]
    o['left']=[(r['name'],[(l['face'],round(l['areaCm2']/1e8,2),l['refused']) for l in r['left']]) for r in q if r['left']]
    o['farLeft']=[(r['name'],[(round(l['areaCm2']/1e8,1),round(l['at']['x']/100),round(l['at']['y']/100),l['refused']) for l in r['farLeft']]) for r in q if r['farLeft']]
    f=[r for r in q if r.get('far')]; big=lambda i:[(r['name'],[(round(x[0],1),x[1],x[2]) for x in r['far'][i] if x[0]>2]) for r in f if any(x[0]>2 for x in r['far'][i])]
    o['far13n']=(round(sum(x[0] for r in f for x in r['far'][0])),round(sum(x[0] for r in f for x in r['far'][1])),sum(bool(r['far'][0]) for r in f),sum(bool(r['far'][1]) for r in f)); o['farBig']=(sum(len(x[1]) for x in big(0)),sum(len(x[1]) for x in big(1)),len(big(0)),len(big(1))); o['farBigLeft']=big(1)
    o['out']=[(r['name'],r['out']) for r in q if r.get('out')]
    # moved without a sign
    o['noSign']=[r['name'] for r in mv if not(r['laid'] or r['ended'] or r['left'] or r['farLeft'])]
    o['kernel']=collections.Counter(k for r in q for k,v in r['cr'].items() for _ in range(v)); o['s5refused']=sum(sum(r['refused'][k].values()) for r in q for k in ('step','prune'))+sum(len(r['refused']['batch']) for r in q)
    ms=sorted(r['msClose']/r['ms5'] for r in q if r.get('ms5')); o['msShare']=[round(100*ms[int(len(ms)*x)],1) for x in(.1,.5,.9)] if ms else None
    km=sorted(100*(r['fb']['km']/r['fa']['km']-1) for r in q if r['fa']['km']>0); o['kmTown']=[round(km[int(len(km)*x)],2) for x in (.5,.9)]+[round(km[-1],1)] if km else None
if len(sys.argv)>2: json.dump(O,open(sys.argv[2],'w'),indent=0)
if __name__=='__main__':
    for s,o in O.items():
        print('==',s); 
        for k,v in o.items(): print('  ',k,str(v)[:700])
