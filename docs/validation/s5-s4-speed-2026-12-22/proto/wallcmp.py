# wallcmp.py <dir a> <dir b> [--towns] : of a's walls the share of length (sampled every 50 cm) farther than 35.6 cm, 1 m, 5 m from b's wall of the same name; largest distance; length, area, vertices, sharp corners (turn over 80 degrees) before and after
import json,sys,os,math
import numpy as np
def ring(e): return np.array([(q['x'],q['y']) for q in e['wall'][0][:-1]],float)
def samp(r):
    o=[]
    for a,b in zip(r,np.roll(r,-1,0)):
        n=max(1,int(np.hypot(*(b-a))//50)); o.append(a+(b-a)*(np.arange(n)[:,None]+.5)/n)
    return np.concatenate(o)
def dist(P,r):
    a=r; d=np.roll(r,-1,0)-r; L=(d*d).sum(1); L[L==0]=1; m=np.full(len(P),1e18)
    for i in range(len(a)):
        t=np.clip(((P-a[i])@d[i])/L[i],0,1); v=P-a[i]-t[:,None]*d[i]; m=np.minimum(m,(v*v).sum(1))
    return np.sqrt(m)
def area(r): x,y=r[:,0],r[:,1]; return abs((x*np.roll(y,-1)-y*np.roll(x,-1)).sum())/2e4
def length(r): return np.hypot(*(np.roll(r,-1,0)-r).T).sum()/100
def sharp(r):
    u=r-np.roll(r,1,0); v=np.roll(r,-1,0)-r; return int((np.abs(np.arctan2(u[:,0]*v[:,1]-u[:,1]*v[:,0],(u*v).sum(1)))>math.radians(80)).sum())
A,B=sys.argv[1:3]; K={}
for f in sorted(os.listdir(A)):
    if not os.path.exists(B+'/'+f): continue
    a=json.load(open(A+'/'+f)); b=json.load(open(B+'/'+f)); eb={e['id']:e for e in b['encs']}; k=a['town'].split(':')[0]+('' if a['town'].endswith('test') else ' CITY')
    for e in a['encs']:
        n=eb.get(e['id'])
        if n is None: print('no wall',a['town'],e['id']); continue
        ra,rb=ring(e),ring(n); d=np.maximum(dist(samp(ra),rb),0); row=(len(d),(d>35.6).sum(),(d>100).sum(),(d>500).sum(),d.max(),length(ra),length(rb),area(ra),area(rb),len(ra),len(rb),sharp(ra),sharp(rb))
        K.setdefault(k,[]).append((a['town'],e['id'],row))
for k,v in K.items():
    R=np.array([r for _,_,r in v]); s=R.sum(0); t={x[0] for x in v}; mv={x[0] for x in v if x[2][4]>35.6}
    print(k.ljust(17),len(t),'towns',len(v),'walls | moved over 35.6 cm in',len(mv),'towns | share of length over 35.6 cm %.1f %%, 1 m %.1f %%, 5 m %.1f %%'%tuple(100*s[1:4]/s[0]),'| largest %.1f m'%(R[:,4].max()/100),'| length %+.2f %% area %+.2f %% vertices %+.1f %% sharp %d -> %d'%(100*(s[6]/s[5]-1),100*(s[8]/s[7]-1),100*(s[10]/s[9]-1),s[11],s[12]))
    if '--towns' in sys.argv:
        for x in sorted(v,key=lambda x:-x[2][4])[:12]: print('   ',x[0],x[1],'%.1f m'%(x[2][4]/100))
