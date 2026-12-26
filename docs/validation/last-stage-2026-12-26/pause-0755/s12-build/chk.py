"""compares the towns laid (r3) with the prototype's (hv/r2) and the base's (hv/r0), and reads the calls"""
import json,glob,os
D='/home/user/maps-scratch/waves/build-M0-c-03-s12/r3/'; H='/home/user/maps-scratch/waves/hv/'
K=['net','walls','gatesAll','stages','log','failures']
def L(f): return json.loads(open(f).readlines()[-1])
same=[];diff=[];mv=0;bad=[];calls=0;ch=0;again=0;unm=[];why=[];nocall=[]
for f in sorted(glob.glob(D+'*.jsonl')):
    t=os.path.basename(f)
    a,b,c=L(f),L(H+'r2/'+t),L(H+'r0/'+t)
    d=[k for k in K if a.get(k)!=b.get(k)]
    (diff if d else same).append((t,d))
    moved=a.get('net')!=c.get('net') or a.get('walls')!=c.get('walls')
    mv+=moved
    out=False; n=0
    for l in open(f+'.edge'):
        q=json.loads(l); calls+=1; again+=not q['again']
        ok= q['first']!=-1 and q['l0']>=q['first']+1 and q['way']<=7500
        x=q['l0']!=q['l1'] or q['e0']!=q['e1']
        ch+=x; n+=x
        if x and ok and not (q['e1']=='none'): bad.append((t,q))
        if not ok or (q['l0']>q['first']+9): out=True
        if x: out=True and out
    if moved and n==0: nocall.append(t)
    if moved and not out: why.append(t)
    if not moved: unm.append(t[:-6])
print('towns',len(same)+len(diff),'as the prototype',len(same),'not',diff[:9]); print('moved against the base',mv,'unmoved',unm)
print('calls',calls,'changed',ch,'a second cut changes',again); print('changed though cut at the first rim node after 75 m or less:',len(bad),bad[:3]); print('moved without a changed call',nocall,'moved without a road outside the class',why)
