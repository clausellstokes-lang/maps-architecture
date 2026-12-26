import json,math,sys,collections
xy=lambda p:(p['x'],p['y'])
def segd(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1]; l=dx*dx+dy*dy; t=0 if l==0 else max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)); return math.dist(p,(a[0]+dx*t,a[1]+dy*t))
f,i=sys.argv[1],int(sys.argv[2]); d=json.loads(open('/home/user/maps-scratch/huntcause/dbg/%s.cd.jsonl'%f).readlines()[-1]); u=d['u'][i]
r=[xy(p) for p in u['l1'][0]]; E=set(zip(r,r[1:]+r[:1])); D=[(a,b) for a,b in E if (b,a) in E]
print('doubled pieces',len(D)//2,'m',round(sum(math.dist(a,b) for a,b in D)/200))
H=collections.Counter()
for t in u['tries']:
    ch=[xy(p) for p in t['chain']]
    dmin=min(min(segd(a,p,q) for p,q in zip(ch,ch[1:])) for a,b in D for a in (a,b)) if D else None
    H[(t['rung'],t['why'],'doubled line within 5 m of the cut' if dmin is not None and dmin<500 else 'apart')]+=1
for k,n in H.most_common(): print(n,k)
t=[t for t in u['tries'] if t['why']!='crossing'][0]; print([(round(p['x']/100,1),round(p['y']/100,1)) for p in t['chain']][:6], t['ends'])
