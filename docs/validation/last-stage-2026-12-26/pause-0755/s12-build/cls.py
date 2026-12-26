"""every town that moves has a main road of the base outside the class: cut at its first rim node, at most 75 m of way at the edge before it, dry within eight nodes"""
import json,glob,os,math
def near(e,ends): x,y=map(int,e.split(',')); return any(math.dist((x,y),p)<=3500 for p in ends)  # S5b lays the last node on its long step's middle: up to a step off
D='/home/user/maps-scratch/waves/build-M0-c-03-s12/r3/'; H='/home/user/maps-scratch/waves/hv/'
def L(f): return json.loads(open(f).readlines()[-1])
bad=[];tot=0;inm=0;outm=0;outu=[];unm=[]; few=[]
for f in sorted(glob.glob(D+'*.jsonl')):
    t=os.path.basename(f); b=L(H+'r0/'+t); a=L(f)
    ends=[p for w in b['net'] if w['c'] in('primary','through') and len(w['pts'])>1 for p in(w['pts'][0],w['pts'][-1])]
    Q=[json.loads(l) for l in open(f+'.edge')]
    road=[q for q in Q if q['e0']=='none' or near(q['e0'],ends)]
    out=[q for q in road if not(q['first']!=-1 and q['first']+1<=q['l0']<=q['first']+9 and q['way']<=7500 and q['e0']!='none')]
    moved=a['net']!=b['net'] or a['walls']!=b['walls']; tot+=1
    if moved and not out: bad.append(t)
    inm+=moved
    if not moved: unm.append(t[:-6]); 
    if not moved and out: outu.append((t[:-6],[(q['way'],q['l0'],q['l1'],q['first'],q['e0']) for q in out]))
print('towns',tot,'moved',inm,'| moved though every main road of the base is in the class:',bad,'| unmoved',unm,'| unmoved with a road outside it',outu)
