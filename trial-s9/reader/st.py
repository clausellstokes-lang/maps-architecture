import json,glob,collections,csv
def load(t):
    r={}
    for f in glob.glob(f'/home/user/maps-scratch/waves/trial-s9/store/fam-{t}-*.jsonl'):
        for l in open(f):
            if l.strip().endswith('}'): x=json.loads(l); r[x['id']]=x
    return r
a,b=load('base'),load('fin2'); print(len(a),len(b))
for n,r in(('base',a),('fin2',b)):
    c=collections.Counter(d['reason'] for x in r.values() for d in x.get('dropped',[])); print(n,c,'refusedruns',sum('refused' in x for x in r.values()),'thrown',sum('thrown' in x for x in r.values()),'hydro',sum('hydro' in x for x in r.values()),'hard',sum(bool(x.get('hard')) for x in r.values()),'retried',sum(bool(x.get('retried')) for x in r.values()),'tribs',sum(len(x.get('t',[])) for x in r.values()))
mv=[i for i in b if a[i].get('dOut')!=b[i].get('dOut')]; print('moved',len(mv),'L0',sum(a[i].get('dL0')!=b[i].get('dL0') for i in b),'rings',sum(a[i].get('rings')!=b[i].get('rings') for i in b),'terrain',sum(a[i].get('d',{}).get('terrain')!=b[i].get('d',{}).get('terrain') for i in b))
print({k:sum(a[i]['d'][k]!=b[i]['d'][k] for i in b if 'd' in a[i] and 'd' in b[i]) for k in('bodies','bridges','land','sites','outfalls','report')})
mism=collections.Counter(); ex={}
late=[];cls=collections.Counter()
for i,x in b.items():
    cut={t['id'] for t in x.get('t',[]) if t.get('cut')}
    for t in x.get('t',[]):
        f=(t['cut']['flowTo'] if t.get('cut') else t['flowTo'])
        if t['flowTo'] in cut: late.append((i,t['id'],t['flowTo'],t['after']))
        if t.get('cut'): continue
        seg=[s.rsplit(' ',1) for s in t['after'].split(', ')] if t['after'] else []
        w=[s[0] for s in seg if s[0]!='land']
        if w:
            last=seg[-1][0]; k=('names none' if f is None else 'right' if f=='water:'+last else 'other body'); k+=(' endLand' if last=='land' else '')
            k+=' edge' if t['edge'] else ''
            cls[k]+=1; ex.setdefault(k,[]).append((i,t['id'],f,t['after']))
print('later body naming a cut one',len(late),late[:6]); print(cls)
for k,v in ex.items(): print(k,v[:4], max(sum(int(s.rsplit(' ',1)[1]) for s in e[3].split(', ')) for e in v))
# flowTo dangling
dang=[(i,t['id'],t['flowTo']) for i,x in b.items() for t in x.get('t',[]) if not t.get('cut') and t['flowTo'] and t['flowTo'] not in x['rings']]
print('dangling',len(dang),dang[:3])
r=list(csv.reader(open('/home/user/maps-architecture/docs/validation/rivers-2026-12-26/s9/mended.tsv'),delimiter='\t'))[1:]
print('before stands',sum(x[3]!='refused' for x in r),'<96',sum(x[3]!='refused' and float(x[5])<.96 for x in r))
print('diff rows',sum(x[3]!=x[4] for x in r))
