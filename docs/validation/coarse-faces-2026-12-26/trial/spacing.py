"""spacing.py <dir>: how near a junction of the close stands to the next junction on the same way, beside how near S5c's own stand"""
import json,glob,sys,math
def run(D):
    new=[];old=[];bad=[]
    for f in glob.glob(D+'/*.json'):
        d=json.load(open(f))
        if 'cut' not in d: continue
        P={}
        for j in d['junctions']:
            q=j[3].split(' ')[0].split(',')
            if len(q)==2: P[j[0]]=(int(q[0]),int(q[1]),j[1],j[2].split())
        on={}
        for i,(x,y,k,a) in P.items():
            for w in a: on.setdefault(w,[]).append((x,y,i))
        L={}
        for c in d['cut']:
            for l in c['laid']:
                if l['how']!='join':
                    for e,w in (('from',l['way']),('to',l['way'])): L[(l[e]['x'],l[e]['y'])]=l['how']
        for i,(x,y,k,a) in P.items():
            if k not in('T','X') : continue
            m=min((math.dist((x,y),(u,v)) for w in a for u,v,n in on[w] if n!=i and (u,v)!=(x,y)),default=1e9)/100
            hit=any(abs(x-u)<30 and abs(y-v)<30 for u,v in L)
            (new if hit else old).append(m)
            if hit and m<12: bad.append((d['name'],i,k,a,round(m,1)))
    for n,l in(('close',new),('S5c',old)): print(n,len(l),{t:f'{sum(x<t for x in l)} ({100*sum(x<t for x in l)/max(1,len(l)):.1f}%)' for t in (6,12,20,30,80)})
    print(bad[:12])
run(sys.argv[1])
