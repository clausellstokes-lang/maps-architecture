import json,math,glob,sys
from shapely.geometry import LineString,Point
T=[('flat',i) for i in (1,2,3,4,7,8,9,10)]+[('river',16)]
for tag in sys.argv[1:]:
    tot=0;bm=0;late=0;par=0;det=[]
    print('##',tag)
    for t,i in T:
        d=json.loads(open(f'{tag}-{t}-{i}.jsonl').readline()); K=max(s['k'] for s in d['stages']); out=[]
        for w in d['ways']:
            if w['stage']!=K or len(w['pts'])<2: continue
            l=LineString(w['pts']); E=lambda p:250000-max(map(abs,p)); tot+=1
            m=sum(1 for q in range(int(l.length/1000)) if E((l.interpolate(q*1000).x,l.interpolate(q*1000).y))<15000)*10
            o=max(E(w['pts'][0]),E(w['pts'][-1])); st=[LineString(q['pts']) for q in d['ways'] if len(q['pts'])>1 and q['id']!=w['id']]
            near=sum(1 for q in range(20,int(l.length/1000)) if min(s.distance(l.interpolate(q*1000)) for s in st)<10000)*10
            bm+=m; late+=o<30000; par+=near; out.append((round(l.length/100),'fork',round(o/100),'border',m,'within100',near))
        print(t,i,d.get('log'),[(s['short'],len(s['unserved'])) for s in d['stages']],out)
    print('roads',tot,'border m',bm,'forks <300 m of border',late,'m within 100 m of a road past the first 200',par)
