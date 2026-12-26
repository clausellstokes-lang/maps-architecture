import sys,re
from sum import load,named
B=load('base')
for v in sys.argv[1:]:
    A=load(v); print(v); d=0; dry=[]; tot=0
    for i,a in A.items():
        b={t['id']:t for t in B[i]['t']}
        for t in a['t']:
            o=b.get(t['id']); tot+=t['kept']-(o['kept'] if o else 0)
            if o and t['kept']<o['kept']-1: d+=1; print('  less than today',i,o['kept'],'->',t['kept'],'named',named(t),t['mend'][1][30:] if len(t['mend'])>1 else t['mend'])
            if t['after'].startswith('land') and (o is None or o['after']!=t['after']): dry.append((i,t['id'],o and o['after'],t['after']))
            if t['mend'] and any('corners' in w for w in t['mend']): print('  corners',i,o and o['kept'],t['kept'],t['made'],[w[30:] for w in t['mend'] if 'corners' in w])
    print('  bodies with less than today',d,'net m2',round(tot),'new end in land',dry)
