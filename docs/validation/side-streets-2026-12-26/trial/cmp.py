"""cmp.py <base dir> <tree dir>: town by town, which records differ, and the sign each differing town shows"""
import json,os,sys
A,B=sys.argv[1:3]
K=['shared','arm','stand','to','turn','touch','stubW','falseX','noLine']
same=[];mv=[]
for f in sorted(set(os.listdir(A))&set(os.listdir(B)),key=lambda f:(f.split('-')[0],int(f.split('-')[1].split('.')[0]))):
    if not f.endswith('.json'): continue
    a,b=(json.load(open(d+'/'+f)) for d in (A,B)); t=f[:-5]
    if 'error' in a or 'error' in b: mv.append((t,'ERROR',a.get('error'),b.get('error'))); continue
    if a['record']==b['record'] and a['lines']==b['lines'] and a['junctions']==b['junctions']:
        same.append(t+('*' if any(a['faults'][k] for k in K) or b['seen'] else '')); continue
    lines=a['lines']!=b['lines']
    first=''
    if lines:
        d=[w for w in b['lines'] if a['lines'].get(w)!=b['lines'][w]] or [w for w in a['lines'] if w not in b['lines']]
        first=min(d,key=lambda w:int(w.split(':')[1])); 
    n=lambda x:f"ways {len(x['lines'])} junctions {len(x['junctions'])} km {x['faults']['km']:.2f}"
    mv.append((t,'LINES' if lines else 'record',n(a),'>',n(b),'first',first,'base',{k:len(a['faults'][k]) for k in K if a['faults'][k]},'rejects',len(a['rejects']),len(b['rejects']),'seen',b['seen'],'left',{k:len(b['faults'][k]) for k in K if b['faults'][k]}))
bad=[m[0] for m in mv if m[1]!='ERROR' and not m[8] and not m[13]]
print(len(same),'equal,',len(mv),'differ; LINES',sum(m[1]=='LINES' for m in mv),'; without a sign',bad)
print('equal though a sign shows:',[s for s in same if s.endswith('*')])
for m in mv: print(*m)
