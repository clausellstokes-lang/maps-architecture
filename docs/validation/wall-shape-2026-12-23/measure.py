"""One measure for every wall line (metres): corners seen with arms of 25 m, how often the line turns back and forth, how much longer it is than its hull."""
import json,gzip,glob,math,sys,statistics as st
ARM=25.0
def wrap(d):
    d=math.fmod(d,360)
    if d>180: d-=360
    if d<=-180: d+=360
    return d
def area(r): return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1]))/2
def peri(r): return sum(math.dist(a,b) for a,b in zip(r,r[1:]+r[:1]))
def hull(p):
    p=sorted(set(p)); h=[]
    for s in (p,p[::-1]):
        k=len(h)
        for q in s:
            while len(h)>=k+2 and (h[-1][0]-h[-2][0])*(q[1]-h[-2][1])-(h[-1][1]-h[-2][1])*(q[0]-h[-2][0])<=0: h.pop()
            h.append(q)
        h.pop()
    return h
def measure(ring,gates,arm=ARM,closed=True):
    r=[tuple(p) for p in ring]
    if r[0]==r[-1]: r=r[:-1]
    r=[p for i,p in enumerate(r) if p!=r[i-1]]
    if area(r)<0: r=r[::-1]
    n=len(r); cum=[0]
    for i in range(n): cum.append(cum[-1]+math.dist(r[i],r[(i+1)%n]))
    L=cum[-1]
    import bisect
    def at(s):
        u=s%L; i=min(n-1,bisect.bisect_right(cum,u)-1); d=cum[i+1]-cum[i]; f=(u-cum[i])/d if d else 0
        a,b=r[i],r[(i+1)%n]; return (a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1]))
    def turn(v,b,f): return wrap(math.degrees(math.atan2(f[1]-v[1],f[0]-v[0])-math.atan2(v[1]-b[1],v[0]-b[0])))
    t=[turn(r[i],at(cum[i]-arm),at(cum[i]+arm)) for i in range(n)]
    peaks=[]
    for i in range(n):
        ok=True
        for j in range(n):
            if j==i: continue
            d=abs(cum[i]-cum[j]); d=min(d,L-d)
            if d<arm and (abs(t[j])>abs(t[i]) or (abs(t[j])==abs(t[i]) and j<i)): ok=False; break
        if ok: peaks.append((t[i],any(math.dist(g,r[i])<10 for g in gates)))
    m=max(8,round(L/arm)); s=[at(k*L/m) for k in range(m)]
    tot=sum(abs(turn(s[k],s[k-1],s[(k+1)%m])) for k in range(m))/360
    m2=max(8,round(L/75)); s2=[at(k*L/m2) for k in range(m2)]
    tot2=sum(abs(turn(s2[k],s2[k-1],s2[(k+1)%m2])) for k in range(m2))/360
    A=abs(area(r)); km=L/1000
    return dict(m=round(L),verts=n,seg50=round(sorted(cum[i+1]-cum[i] for i in range(n))[n//2],1),o45=sum(p>45 for p,_ in peaks),o60=sum(p>60 for p,_ in peaks),o80=sum(p>80 for p,_ in peaks),o120=sum(p>120 for p,_ in peaks),i45=sum(p<-45 for p,_ in peaks),i60=sum(p<-60 for p,_ in peaks),i80=sum(p<-80 for p,_ in peaks),
      nogate60=sum(abs(p)>60 and not g for p,g in peaks),tip=round(180-max(p for p,_ in peaks)),notch=round(180+min(p for p,_ in peaks)),turn25=round(tot,2),turn75=round(tot2,2),hull=round(L/peri(hull(r)),3),circle=round(L/(2*math.sqrt(math.pi*A)),3))
if __name__=='__main__':
    # usage: python3 measure.py <file of rings: one JSON object a line, {"ring":[{"x","y"}...], "gates":[...]} in cm>
    for l in open(sys.argv[1]):
        d=json.loads(l); print({k:d[k] for k in d if k not in('ring','gates')},measure([(p['x']/100,p['y']/100) for p in d['ring']],[(p['x']/100,p['y']/100) for p in d['gates']]))
