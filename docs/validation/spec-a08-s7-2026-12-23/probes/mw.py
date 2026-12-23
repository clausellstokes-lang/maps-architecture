import json,re,math,glob,os
K='/home/user/maps-scratch/'; exec(open(K+'pr/ways.py').read().split("R={'wall 1'")[0].replace("A,B=sys.argv[1:3]",""))
o=[]
import sys
for f in sorted(glob.glob(K+'x_all/*.json')):
    a=json.load(open(f.replace('x_all','k_none')));b=json.load(open(f)); rx=r'spines/|roads/'
    A={k:l for k,l in a['lines'].items() if re.search(rx,k) and len(l)<4000};B={k:l for k,l in b['lines'].items() if re.search(rx,k) and len(l)<4000}
    if sorted(map(str,A.values()))==sorted(map(str,B.values())): continue
    L=lambda X:round(sum(math.hypot(q[0]-p[0],q[1]-p[1]) for p,q in segs(X.values()))/100)
    SB=segs(B.values());gB=grid(SB);SA=segs(A.values());gA=grid(SA)
    pa=samp(list(A.values()))[::8];pb=samp(list(B.values()))[::8]; d=[near(p,SB,gB)/100 for p in pa]; e=[near(p,SA,gA)/100 for p in pb]
    o.append((round(100*sum(x>5 for x in d+e)/len(d+e),1),os.path.basename(f)[:-5],next((x[0] for x,y in zip(a['roots'],b['roots']) if x!=y),None),'lines',len(A),len(B),'length m',L(A),L(B),'median',round(sorted(d+e)[len(d+e)//2],2)))
for r in sorted(o,reverse=True)[:12]: print(r)
print(len(o),'towns with a main way moved; over 5 m of >1 % of length:',sum(r[0]>1 for r in o))
