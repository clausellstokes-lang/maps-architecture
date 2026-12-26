import json,sys
W='/home/user/maps-scratch/waves/s24/'
def load(t):
    d={}
    for k in (0,1):
        for l in open(f'{W}{t}-{k}.jsonl'):
            r=json.loads(l); d[r['c']]=r['rows']
    return d
B=load('cenB');P=load(sys.argv[1] if len(sys.argv)>1 else 'cenP')
same=moved=0;new=[];lost=[];late=0;bad=[]
att=[]
for c in sorted(B):
    if c not in P: print('missing',c); continue
    div=False
    for b,p in zip(B[c],P[c]):
        if 'first' in p: att.append((c,p))
        if p.get('bad'): bad.append((c,p['way'],p['bad']))
        if div: late+=1; continue
        if b['ok']==p['ok'] and b['print']==p['print']: same+=1
        elif not b['ok'] and p['ok']: new.append((c,p['way'],p.get('cls'),p.get('npts'),p.get('third'))); div=True
        elif b['ok'] and not p['ok']: lost.append((c,p['way'])); div=True
        else: moved+=1; print('MOVED',c,p['way']); div=True
print('cases',len(B),'chains same',same,'moved',moved,'newly committed',len(new),'lost',len(lost),'after a divergence',late,'bad',bad)
for n in new: print('  NEW',*n)
for l in lost: print('  LOST',*l)
c2=[(p['second'],p['first'],c,p['way']) for c,p in att if p['ok2'] and not p['ok1']]
print('committed by the first',sum(p['ok1'] for _,p in att),'second',len(c2),'third',sum(p['ok3'] and not p['ok2'] for _,p in att),'none',sum(not p['ok3'] for _,p in att))
print('second-attempt commits, by second/first:');c2.sort(key=lambda x:-x[0]/max(1,x[1]))
for s,f,c,w in c2[:6]: print('  ',round(s/max(1,f),2),s,f,c,w)
print('by spend:');[print('  ',s,f,c,w) for s,f,c,w in sorted(c2,reverse=True)[:8]]
r=[(p['second'],p['first'],p['before'],c,p['way']) for c,p in att if not p['ok2']]
print('second attempt without a commit, largest:');[print('  ',*x) for x in sorted(r,reverse=True)[:12]]
t=[(p['third'],p['first'],p['second'],p['ok3'],c,p['way']) for c,p in att if p['third']]
print('third, commits:');[print('  ',*x) for x in sorted([x for x in t if x[3]],reverse=True)[:14]]
print('third, refused:');[print('  ',*x) for x in sorted([x for x in t if not x[3]],reverse=True)[:8]]
