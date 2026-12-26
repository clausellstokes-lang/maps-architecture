"""walls2.py <out folder> <list>: what J897 asks: shared lines, pieces between two walls, waists, fallbacks, roads at a wall's foot and off a gate; both forms."""
import json,sys,os,statistics as st
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from pieces import pieces,foot
from offgate import places
O=sys.argv[1]
for on in '01':
    F=0;off=[];n=0;two=0;near=[];sh=[];fall=[];pc=[];wa=[];btw=[];draw=0;loose=[];gates=[]
    for l in open(sys.argv[2]):
        a=l.split()
        if not a or a[0][-1]!=on or a[0][0]=='B': continue
        d=json.loads(open(f'{O}/fig/{a[0]}.jsonl').readlines()[-1])
        try: r=json.load(open(f'{O}/{a[0]}.json'))
        except FileNotFoundError: continue
        n+=1; F+=foot(r); off+=[(a[0],p[4]) for p in places(r)]
        if d['log']: print('  refused',a[0],d['log'][0][:130]); continue
        if len(d['walls'])<2: continue
        two+=1; s=d.get('shared'); w=d['walls'][1]; p=pieces(r); pc+=[(a[0],x['ha'],x['wide'],x['old'],x['new']) for x in p]
        if on=='1':
            if isinstance(s,list) and s and not w['course']: sh.append((a[0],[round(x['lengthCm']/100) for x in s],[y for x in s for y in x['angles']])); near.append(a[0])
            elif isinstance(s,str) or (s and w['course']): fall.append((a[0],s if isinstance(s,str) else w['course'][:80])); near.append(a[0])
            if d.get('waists'): wa.append((a[0],d['waists']))
            if d.get('boundM'): btw.append((a[0],round(d['plazaToBankM']) if d.get('plazaToBankM') else None,w['gap'][0]))
            loose+=[round(x['lengthCm']/100,1) for z in d['strips'][:2] if z for x in z['loose']]
            gates.append((w['main']+d.get('sharedGates',0),w['n']))
    print('form','new' if on=='1' else 'today','towns',n,'two walls',two,'| m of main road at a wall\'s foot',F,'| off a gate',off)
    bad=[x for x in pc if x[2]<7 or not x[3] or not x[4]]; print('  pieces',len(pc),'least wide ha',min((x[2] for x in pc if x[0][1]!='s'),default=None),'breaking 7 ha or a gate each',bad)
    if on=='1': print('  shared',len(sh),sh,'\n  fallbacks',fall,'\n  waists',wa,'\n  two walls at a bounding river: (town, plaza to bank m where town between was drawn, least gap m)',btw,'\n  loose tips m',sorted(loose)[-8:],'\n  later wall gates short',[g for g in gates if g[0]<g[1]],'of',len(gates))
