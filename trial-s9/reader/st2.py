exec(open('/home/user/maps-scratch/waves/trial-s9/reader/st.py').read().split("a,b=load")[0])
import collections
a,l1,l2,b=load('base'),load('l1'),load('l2'),load('fin2')
for n,x,y in(('L1',a,l1),('L2 alone',a,l2),('both',a,b)):
    d=[i for i in y if x[i]['dOut']!=y[i]['dOut']]
    print(n,len(d),{k:sum(x[i]['d'][k]!=y[i]['d'][k] for i in y) for k in('bodies','bridges','land','sites','outfalls','report')},'rings',sum(x[i]['rings']!=y[i]['rings'] for i in y))
    g=c=0
    for i in d:
        p,q=collections.Counter(x[i]['outf'].split()),collections.Counter(y[i]['outf'].split()); g+=sum((p-q).values()); c+=sum((q-p).values())
    print(' gone',g,'new',c)
f1=sum(t['kept'] for x in a.values() for t in x['t'] if any('mended' in w for w in t['mend']));f2=sum(t['kept'] for x in b.values() for t in x['t'] if any('mended' in w for w in t['mend']));print('mended area',f1,f2,f2-f1)
ids=[i for i in b if a[i]['dOut']!=b[i]['dOut']]
open('/home/user/maps-scratch/waves/trial-s9/reader/ids.txt','w').write(';'.join(ids))
un=[(i,t['id']) for i,x in a.items() for t in x['t'] if any('mended' in w for w in t['mend']) and t['kept']<.96*t['made'] and not any('left out' in w for w in t['mend'])];print('unnamed base',len(un))
print('mid', max(t['cut']['lenM'] for x in b.values() for t in x['t'] if t.get('cut')), min(t['cut']['lenM'] for x in b.values() for t in x['t'] if t.get('cut')),min(t['cut']['n'][1] for x in b.values() for t in x['t'] if t.get('cut')))
