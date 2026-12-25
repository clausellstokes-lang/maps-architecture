import gzip,json,math,sys
S='store/cap/'; OUT='/home/user/maps-architecture/plat/packages/layout/test/enceinte/fixtures/'
def seg(p,a,b):
    dx,dy=b['x']-a['x'],b['y']-a['y']; l=dx*dx+dy*dy
    t=0 if l==0 else max(0,min(1,((p['x']-a['x'])*dx+(p['y']-a['y'])*dy)/l))
    return math.hypot(a['x']+t*dx-p['x'],a['y']+t*dy-p['y'])
def near(p,ring,r): return any(seg(p,ring[i],ring[(i+1)%len(ring)])<=r for i in range(len(ring)))
xy=lambda q:[q['x'],q['y']]
def cross(src,enc,out,note):
    caps=json.load(gzip.open(S+src)); c=[c for c in caps if c['tag']=='cross' and c['encId']==enc][0]
    w=[]; onw=set()
    for a in c['waters']:
        d={'body':a['body'],'ring':[xy(q) for q in a['ring']]}
        if a.get('holes'): d['holes']=[[xy(q) for q in h] for h in a['holes']]
        w.append(d); onw|={(q['x'],q['y']) for h in [a['ring'],*a.get('holes',[])] for q in h}
    seen=set(); oth=[]
    for q in c['verts']:
        t=(q['x'],q['y'])
        if t in onw or t in seen: continue
        seen.add(t)
        if near(q,c['ring'],6000): oth.append(list(t))
    d={'note':note,'bandCm':c['band'],'pins':sorted(c['pins']),'ring':[xy(q) for q in c['ring']],'ring0':[xy(q) for q in c['ring0']],'waters':w,'others':oth}
    s=json.dumps(d,separators=(',',':'))
    open(OUT+out,'w').write(s+'\n'); print(out,len(s),len(d['ring']),[len(a['ring']) for a in w],len(oth))
if __name__=='__main__':
    cross('relief-60_coarse_city_242.json.gz','enceinte:1','relief60c-s242-stage1.json',"crossWater's input on relief-60 coarse, CITY, seed 242, stage 1 (S3), as the tree before M0-c-02 S8 handed it; coordinates in cm; others: the arena's level <= 1 vertices within 60 m of the ring that are no water ring's")
    cross('relief-60_coarse_city_239.json.gz','enceinte:2','relief60c-s239-stage2.json',"crossWater's input on relief-60 coarse, CITY, seed 239, stage 2 (S5a), as the tree before M0-c-02 S8 handed it; coordinates in cm; others: the arena's level <= 1 vertices within 60 m of the ring that are no water ring's")
