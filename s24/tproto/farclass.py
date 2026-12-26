# farclass.py : each point of today's setback lines farther than 35.6 cm from the exact ones (one corridor a road in both), with what stands there: distance to the wall against the width, to the nearest road's edge, today and exact
import json,math,os
F='/home/user/maps-scratch/fa/dump/'
def pl(q,l,closed=False):
    m=1e18
    for a,b in zip(l,l[1:]+(l[:1] if closed else [])):
        ux,uy=b['x']-a['x'],b['y']-a['y'];L=ux*ux+uy*uy;t=0 if L==0 else max(0,min(1,((q['x']-a['x'])*ux+(q['y']-a['y'])*uy)/L));m=min(m,math.hypot(q['x']-a['x']-t*ux,q['y']-a['y']-t*uy))
    return m
for s in 'hills','mixed','flat':
    for f in sorted(os.listdir(F+f'one-{s}-0')):
        if 'relief-3000-26' in f: continue
        a=json.load(open(F+f'one-{s}-0/'+f)); b=json.load(open(F+f'one-{s}-lc/'+f)); eb={e['id']:e for e in b['encs']}
        for e in a['encs']:
            n=eb[e['id']]
            for l in e['setback']:
                for i,q in enumerate(l):
                    d=min((pl(q,m) for m in n['setback']),default=1e9)
                    if d<=35.6: continue
                    W=pl(q,e['wall'][0]); near=min((abs(W-w),k) for k,w in a['w'].items())
                    rd=min(((pl(q,x),y['id'],(y['width'] if isinstance(y['width'],(int,float)) else 0)) for y in a['ways'] for x in y['lines']),default=(1e9,'',0))
                    nv=min((math.hypot(q['x']-z['x'],q['y']-z['y']),pl(z,n['wall'][0])) for m in n['setback'] for z in m)
                    end='end' if i in(0,len(l)-1) else 'inner'
                    print(a['town'],e['id'],(q['x'],q['y']),'off %.0f cm'%d,'| today %.0f from the wall (%s line, %+.0f)'%(W,near[1],W-a['w'][near[1]]),'| road centre %.0f (%s)'%(rd[0],rd[1]),'|',end,'| nearest new point %.0f away, %.0f from the wall'%nv)
