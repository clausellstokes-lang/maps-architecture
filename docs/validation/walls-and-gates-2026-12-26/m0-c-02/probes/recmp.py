import json,os,glob
W='/home/user/maps-scratch/waves/trial/'
def rd(d,b):
    for x in d:
        f=W+x+'/'+b+'.jsonl'
        if os.path.exists(f) and os.path.getsize(f): return json.loads(open(f).readlines()[-1])
def fig(d,nud=True):
    q=dict(map=not d.get('thrown') and 'cs' in d,course=[(s['course']['laid'],s['course']['why'],sorted((h['at'],h['index'],h['why']) for h in s['course']['held'])) for s in d.get('cs',[]) if s],water=[len(w['water']) for w in d.get('walls',[])],loose=[[l[0] for l in s['loose'] if l[0]>1500] for s in d.get('cs',[]) if s],walls=[w['ring'] for w in d.get('walls',[])],gates=[w['main'] for w in d.get('walls',[])])
    if nud: q['nudge']=[max(v if isinstance(v,int) else 99999 for v in n['d']) if 'd' in n else n for n in d.get('nud',[])]
    return q
un={'-'.join(l.split()[:2]) for l in open(W+'un20.txt')}
for old,new,n in ((['base','six-base2'],['re-base'],'plain'),(['after2','six-proto'],['re-proto'],'prototype')):
    N=S=L0=L1=0; D=[]
    for f in sorted(glob.glob(W+new[0]+'/*.jsonl')):
        b=os.path.basename(f)[:-6]; a,c=rd(old,b),rd(new,b)
        if a is None or c is None: print('missing',b); continue
        N+=1; A,C=fig(a),fig(c); df=[k for k in A if A[k]!=C[k]]; L0+=(a.get('dig') or [0])[0]!=(c.get('dig') or [0])[0]; L1+=(a.get('dig') or [0,0])[1]!=(c.get('dig') or [0,0])[1]
        if df: D.append((b,'(one of the 20)' if b in un else '',df,{k:(A[k],C[k]) for k in df if k not in('walls','gates')}))
        else: S+=1
    print(n,N,'towns; all figures and wall lines the same',S,'; L0 differs',L0,'L1 differs',L1); [print('  ',x) for x in D]
