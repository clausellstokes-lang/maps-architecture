import json,math,sys
sys.path.insert(0,'/home/user/maps-scratch/visual')
from detail import turns,L
def cls(P):
    t=turns(P,False); soft=sum(1<=x<=15 for x in t); sharp=sum(x>30 for x in t)
    return 'curved' if soft>=3 else 'bent' if sharp else 'straight'
tot={}
for s in ('c4','i1','i2','i3','i4'):
    row=[]
    for f in ('base','lay'):
        d=json.load(open(f'/home/user/maps-scratch/visual/{f}-{s}.json'))
        lanes=[[(p['x'],p['y']) for p in w['line']] for w in d['ways'] if w['class']=='lane']
        c={'curved':0,'bent':0,'straight':0}; both=0
        for P in lanes:
            c[cls(P)]+=1; both+=sum(x>30 for x in turns(P,False))
        c['sharp bends']=both; c['lanes']=len(lanes); row.append(c)
        for k,v in c.items(): tot.setdefault(k,[0,0])[f=='lay']+=v
    print(s,' | '.join(f"{k} {row[0][k]} -> {row[1][k]}" for k in row[0]))
print('all five',' | '.join(f"{k} {a} -> {b} ({100*(b-a)/a:+.1f}%)" for k,(a,b) in tot.items()))
