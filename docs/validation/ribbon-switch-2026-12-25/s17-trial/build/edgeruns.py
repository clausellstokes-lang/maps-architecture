import json,glob,os,sys
# metres a main road runs within W cm of the map's edge, and near parallel to it by lasting over 150 m in one piece
def runs(f,W):
    net=None
    for l in open(f):
        d=json.loads(l)
        if 'net' in d: net=d['net']
    out=[]
    if net is None: return out
    H=max(max(abs(x),abs(y)) for r in net for x,y in r['pts'])
    for r in net:
        if r['c'] not in('primary','through'): continue
        for side in range(4):
            cur=0
            for (a,b),(c,d) in zip(r['pts'],r['pts'][1:]):
                n=max(1,int(((a-c)**2+(b-d)**2)**.5//500)); L=((a-c)**2+(b-d)**2)**.5/n
                for t in range(n):
                    f_=(t+.5)/n; x=a+(c-a)*f_; y=b+(d-b)*f_
                    if H-(x,-x,y,-y)[side]<=W: cur+=L
                    else:
                        if cur>15000: out.append((round(cur/100),r['s']))
                        cur=0
            if cur>15000: out.append((round(cur/100),r['s']))
    return sorted(out,reverse=True)
if __name__=='__main__':
    for d in sys.argv[2:]:
        A={os.path.basename(f)[:-6]:runs(f,int(sys.argv[1])) for f in glob.glob(d+'/*.jsonl')}
        A={k:v for k,v in A.items()}
        al=[(m,s,k) for k,v in A.items() for m,s in v]
        print(os.path.basename(d),len(A),'towns',sum(bool(v) for v in A.values()),'runs',len(al),'stage1',sum(s==1 for _,s,_ in al),'m',sum(m for m,_,_ in al),sorted(al,reverse=True)[:6], {k:A.get(k) for k in('river-21','flat-13','flat-9','relief-60c-12','relief-3000-1')})
