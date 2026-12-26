# look2.py <store>: what is left after the four cures, and every piece the row's rule (E) or the market's (D) moves
import json,glob,sys
D=sys.argv[1]; dg=lambda x:(x['dig'],x['arena'])
O=lambda x:[w for w in x['rows'] if w[6]]
for f in sorted(glob.glob(D+'/*.json')):
    r=json.load(open(f)); v=r['vs']; b=v['0']; lim=sum(b['band'])*1e4+100; n=r['name']; A=v['ABED']
    for w in A['rows']:
        if w[6] and w[2]>lim: print('BIGLEFT',n,b['band'],w[:10],'faces',w[3],'merged into it',[m for m in A['merges'] if m[1]==w[0]])
        if not w[6] and (w[2]<1000 or (w[8]<20 and w[2]<b['band'][0]*1e4)): print('SMALLLEFT',n,w)
    if dg(b)!=dg(v['D']):
        print('D',n,[w for w in b['rows'] if not w[6] and w[2]<3000],'-> merges',[m for m in v['D']['merges'] if m not in b['merges']], 'in',sum(1 for w in b['rows'] if not w[6]),sum(1 for w in v['D']['rows'] if not w[6]),'nd',b['nd'])
    for L in 'EF':
        if dg(b)!=dg(v[L]): print(L,n,[(s['a'],s['wall'],s['width'],s['raw'],s['at']) for s in b['scraps'] if s not in v[L]['scraps']],'-> stands',[w for w in v[L]['rows'] if w[0] not in {q[0] for q in b['rows']}])
    if len(v['B']['scraps'])!=len(b['scraps']): print('B scrap',n,[s for s in v['B']['scraps'] if s not in b['scraps']],[m for m in b['merges'] if m not in v['B']['merges']])
    if dg(b)!=dg(v['B']): 
        new=[w[2] for w in O(v['B']) if w[0] not in {q[0] for q in O(b)}]
        if new: print('B stands apart now',n,new)
