import json,math,sys,statistics as st
def ring(r):
    out=[(p['x'],p['y']) for p in r]
    return out[:-1] if len(out)>1 and out[0]==out[-1] else out
def turns(P,closed):
    n=len(P); T=[]
    for i in (range(n) if closed else range(1,n-1)):
        a,b,c=P[i-1],P[i],P[(i+1)%n]
        u=(b[0]-a[0],b[1]-a[1]); v=(c[0]-b[0],c[1]-b[1])
        if u==(0,0) or v==(0,0): continue
        T.append(abs(math.degrees(math.atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1]))))
    return T
def area(P): return abs(sum(P[i-1][0]*P[i][1]-P[i][0]*P[i-1][1] for i in range(len(P))))/2/1e4
def L(P): return sum(math.dist(a,b) for a,b in zip(P,P[1:]))/100
def q(v,p): v=sorted(v); return v[min(len(v)-1,int(p*len(v)))] if v else 0
def meas(f):
    d=json.load(open(f)); m={}
    B=[ring(b['rings'][0]) for b in d['blocks']]
    m['blocks']=len(B); m['outline points']=sum(map(len,B)); m['points per block']=round(m['outline points']/len(B),2)
    t=[x for p in B for x in turns(p,True)]
    for k in (5,15,30,60): m[f'corners over {k} deg']=sum(x>k for x in t)
    m['soft bends 1-15 deg']=sum(1<x<=15 for x in t)
    ar=[area(p) for p in B]
    for k in (200,400,600): m[f'blocks under {k} m2']=sum(a<k for a in ar)
    m['median block m2']=round(q(ar,.5)); m['smallest m2']=round(min(ar))
    lanes=[[(p['x'],p['y']) for p in w['line']] for w in d['ways'] if w['class']=='lane']
    m['lanes']=len(lanes); m['lane km']=round(sum(map(L,lanes))/1000,2); m['lane points']=sum(map(len,lanes))
    m['lanes with a bend over 5 deg']=sum(any(x>5 for x in turns(p,False)) for p in lanes)
    m['bends in lanes over 5 deg']=sum(sum(x>5 for x in turns(p,False)) for p in lanes)
    m['lanes under 20 m']=sum(L(p)<20 for p in lanes)
    s=[L(p)/max(1e-9,math.dist(p[0],p[-1])/100) for p in lanes if math.dist(p[0],p[-1])>100]
    m['lane length / straight line']=round(sum(s)/len(s),4)
    return m
if __name__=='__main__':
    for s in sys.argv[1:]:
        a,b=meas(f'base-{s}.json'),meas(f'lay-{s}.json'); print('==',s)
        for k in a: print(f'  {k:32s}{a[k]:>12}{b[k]:>12}   {("%+.1f%%"%(100*(b[k]-a[k])/a[k])) if a[k] else ""}')
