import json,sys,collections,re
T='/home/user/maps-scratch/waves/trial-s9/store/'
def load(tag):
    R={}
    for p in range(8):
        try:
            for l in open(f'{T}fam-{tag}-{p}.jsonl'):
                if l.endswith('}\n'): r=json.loads(l); R[r['id']]=r
        except FileNotFoundError: pass
    return R
def named(t): return sum(int(m) for w in t["mend"] for m in re.findall(r"corners of (\d+) m²",w))+sum(int(m) for w in t['mend'] for m in re.findall(r'a part of (\d+) m²',w))+sum(int(m) for w in t['mend'] for m in re.findall(r'inside, dropped: (\d+) m²',w))
if __name__=='__main__':
    R=load(sys.argv[1]); C=collections.Counter
    print('runs',len(R),'refused',sum('refused' in r for r in R.values()),'hydro',sum('hydro' in r for r in R.values()),'thrown',[r['thrown'] for r in R.values() if 'thrown' in r][:3],'hard',sum(len(r.get('hard',[])) for r in R.values()),'left out',dict(C(d['reason'] for r in R.values() for d in r.get('dropped',[]))),'retried',sum(r.get('retried',0) for r in R.values()),'runs entering dropFolds',sum(r.get('folds',0)>0 for r in R.values()),'body order same',sum(r.get('same',True) for r in R.values()))
    ts=[(i,t) for i,r in R.items() for t in r.get('t',[])]
    print('tributaries standing',len(ts),'made not a number',[t['made'] for _,t in ts if isinstance(t['made'],str)][:3])
    k=[(t['kept']/t['made'],(t['kept']+named(t))/t['made'],i,t) for i,t in ts]
    fast=[x for x in k if not x[3]['mend']]; slow=[x for x in k if x[3]['mend'] and not any('mended' in w for w in x[3]['mend'])]; me=[x for x in k if any('mended' in w for w in x[3]['mend'])]
    for n,L in (('fast',fast),('kernel',slow),('mended',me)):
        print(n,len(L),'least share',round(min(x[0] for x in L),4),'under 96%',sum(x[0]<.96 for x in L),'under 96% counting the named',sum(x[1]<.96 for x in L))
    for a,b,i,t in sorted(k,key=lambda x:x[1])[:int(sys.argv[2]) if len(sys.argv)>2 else 40]:
        print(f'{a:.3f} {b:.3f}',i,t['id'][6:],t['made'],t['kept'],t.get('step'),named(t),len(t['mend']))
