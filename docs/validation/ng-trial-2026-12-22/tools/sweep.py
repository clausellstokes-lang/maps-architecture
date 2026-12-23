#!/usr/bin/env python3
"""sweep.py : the five steps on the 20 reference outlines. ours pooled over 5 seeds; KS the median of the 5 single-seed distances, at the row's bin edges."""
import json,os,sys,statistics as st,random,collections
sys.path.insert(0,os.path.dirname(__file__)); from detail import rect,area,q
W='/home/user/maps-scratch'; P=W+'/wt-today/plat/packages/testkit/baselines/'
b=json.load(open(P+'baselines.json')); b=b if isinstance(b,list) else b['rows']; ROW={r['id'].split('/')[-1]:r for r in b if r['metric']=='block.area'}
ng=json.load(open(P+'ng-faces.json')); TPL={h['id']:h['template'] for h in ng['hoods']}
def ks(v,key):
    B,H=ROW[key]['values']['bins'],ROW[key]['values']['histogram']; n=sum(H); c=0; d=0; off=len(H)-len(B)  # off 1: an underflow and an overflow bin
    for i,e in enumerate(B):
        c=sum(H[:i+1]) if off==1 else sum(H[:i]); d=max(d,abs(c/n-sum(x<=e for x in v)/len(v)))
    return d
leaf=collections.defaultdict(set)
for f in ng['faces']: leaf[f['hood']]|=set(f['blockAreasCm2'])
def refq(t,p):
    r=ROW['all' if t=='all' else 'template-'+t]['values']; H,B=r['histogram'],r['bins']; n=sum(H); c=0
    for i,h in enumerate(H):
        if h and c+h>=p*n: lo=B[i-1] if i else 0; hi=B[i] if i<len(B) else B[-1]; return lo+(hi-lo)*(p*n-c)/h
        c+=h
D={'all':'27.8 / 39.0 / 57.0','area':'30.0 / 39.7 / 54.6'}
fm=lambda v,dg=0:' / '.join(f'{x:.{dg}f}' for x in v)
def cnt(e): return '–' if e is None else round(st.median(e['perSeed']),1) if 'perSeed' in e else str(e)[:60]
if __name__=='__main__':
    for pr in('0.3','0.1305'):
        for t in('all','area','ring','square','street'):
            print(f"\n**prosperity {pr}, {t}**\n\n| step | KS area | area p10/p50/p90 m2 | depth p10/p50/p90 m | length p50 m | blocks a ha | four-arm share | blocks a hood off the outline (median) | blocks | refused |\n|---|---|---|---|---|---|---|---|---|---|")
            key='all' if t=='all' else 'template-'+t
            L=[a/1e4 for h,s in leaf.items() if t in('all',TPL[h]) for a in s]
            print(f"| reference | – | {fm([refq(t,p) for p in(.1,.5,.9)])} | {D.get(t,'not in the files')} | – | {1e4*len(L)/sum(L):.2f} (leaves of the recorded faces) | {next(r['values']['p50'] for r in b if r['id']=='ng/medium/junction.share4/'+key):.3f} | {next((r['values']['p50'] for r in b if r['id']=='ng/medium/block.countTemplate/'+key),'–')} | {ROW[key]['values']['n']} | – |")
            for s,f in(('0','today'),('0.25','0.25'),('0.5','0.5'),('0.6667','0.6667'),('0.75','0.75'),('1','cells')):
                p=f'{W}/hoods/{f}-{pr}.json'
                if not os.path.exists(p+'.judge'): continue
                R=json.load(open(p)); S=collections.defaultdict(list); X=[]; bad=0; J=json.load(open(p+'.judge'))
                for r in R:
                    if t not in('all',r['template']): continue
                    if r['setup'] or r['refused']: bad+=1; continue
                    for k in r['blocks']:
                        if k['content'] in('square','green','yard'): continue
                        a=area(k['ring']); S[r['seedIndex']].append(a); X.append((a,)+rect(k['ring']))
                A=[x[0] for x in X]; print(f"| {s} | {J['block.area/'+key]:.3f} (own count {st.median(ks(v,key) for v in S.values()):.3f}) | {fm([q(A,p) for p in(.1,.5,.9)])} | {fm([q([x[1] for x in X],p) for p in(.1,.5,.9)],1)} | {q([x[2] for x in X],.5):.1f} | {1e4*len(A)/sum(A):.2f} | {J.get('junction.share4/'+key) and round(J['junction.share4/'+key],4)} | {cnt(J.get('block.countTemplate/'+key))} | {len(A)} | {bad} |")
