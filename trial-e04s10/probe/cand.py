# cand.py: the towns where a scrap can have been refused by the bound, read off the stored records of variant I (a superset)
import json,glob,random
D='/home/user/maps-scratch/waves/trial-e04s10/'; R={}
for s in('all','hq'):
    for f in glob.glob(D+s+'/*.json'):
        r=json.load(open(f)); R[r['name']]=r
stand={};order={};wide={}
for n,r in R.items():
    x=r['vs']['I']; fl=x['band'][0]*1e4
    for w in x['rows']:
        if w[1] not in('leftover','remainder') or len(w)<11: continue
        reach=[k for k in w[10] if k[0]=='d' and k[1].isdigit() and not int(k.split('|')[1])&(4|16|32|64|128)]
        if reach: (stand if w[8]<20.5 else wide).setdefault(n,[]).append((w[2],w[8]))
    last=0
    for m in x['merges']:
        if m[4]=='count': continue
        if m[3]<last: order.setdefault(n,[]).append((m[3],last,m[4]))
        last=max(last,m[3])
print('thin and standing',len(stand),stand); print('wide by its outline, standing',len(wide)); print('merged out of order',len(order),sum(map(len,order.values())),'under 9000 m2',{n for n,q in order.items() if any(a<9000 for a,_,_ in q)}.__len__())
json.dump([stand,wide,order],open(D+'cand.json','w'))
print(len(set(stand)|set(wide)|set(order)),len(R))
