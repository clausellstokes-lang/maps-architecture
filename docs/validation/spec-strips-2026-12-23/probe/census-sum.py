import json,glob,os
R={}
for f in glob.glob('census/*.json'):
    k,s,v=os.path.basename(f)[:-5].rsplit('-',2); R[(k,int(s),v)]=json.load(open(f))
import sys
for k in ('relief-3000','relief-60','flat','river'):
    for v in ('0','7','8'):
        T=[R[x] for x in sorted(R) if x[0]==k and x[2]==v]
        if not T: continue
        print(k,{'0':'today','7':'line 7','8':'lines 7+8'}[v],'towns',len(T),'| loose m sum %.1f'%sum(t['loose'] for t in T),'worst town %.1f'%max(t['loose'] for t in T),'longest run %.1f'%max(t['worst'] for t in T),'| uncut blocks',sum(t['unresolved'] for t in T),'ha %.2f'%sum(sum(t['unHa']) for t in T),'| refused',sum(1 for t in T if t['stages'] or t.get('error') or t['bugs']),'| blocks',sum(t['blocks'] or 0 for t in T),'strip faces',sum(t['stripFaces'] for t in T))
same=[(x[0],x[1]) for x in R if x[2]=='8' and (x[0],x[1],'0') in R and R[x]['setback']==R[(x[0],x[1],'0')]['setback']]; print('towns whose setback lines are equal:',same)
print('first wall replaced', {k:sum(1 for x in R if x[0]==k and x[2]=='8' and R[x]['replaced'][0]>0) for k in ('relief-3000','relief-60','flat','river')})
