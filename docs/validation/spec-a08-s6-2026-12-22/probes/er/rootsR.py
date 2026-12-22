import json,glob,os
from collections import Counter
c=Counter(); inr=[]; ret=res=fl=0; s6=[]; ov=0; ms=0; st=Counter(); same=[]; tm=[0,0]
for f in sorted(glob.glob('/home/user/maps-scratch/benchR/*.json')):
    a=json.load(open(f.replace('benchR','bench'))); b=json.load(open(f)); n=os.path.basename(f)[:-5]
    first=next((x[0] for x,y in zip(a['stageRoots'],b['stageRoots']) if x!=y),None)
    if len(a['stageRoots'])!=len(b['stageRoots']): first=(first,'stages',len(a['stageRoots']),len(b['stageRoots'])); print(n,first,b['bugs'],a['bugs'])
    if a['root']==b['root']: same.append(n)
    c[str(first)]+=1; inr+=b['inr']; ret+=b['retries']; res+=b['reordered']; fl+=b['flips']; ms+=b['relMs']; ov+=b['overlays'] or 0
    if a['perimeter']!=b['perimeter'] and first=='S6': s6.append(n)
    wa=[s['warnings'] for s in a['stages']]; wb=[s['warnings'] for s in b['stages']]
    if wa!=wb: st[n]=1
print('towns',sum(c.values()),'first stage that moves',c,'same roots',len(same)); print('S6 only',s6); print('flips',fl,'overlays',ov,'retries',ret,'rescued',res,'rel ms',round(ms),'inradius max',sorted(inr)[-8:],'median',sorted(inr)[len(inr)//2]); print('warnings differ',len(st))
