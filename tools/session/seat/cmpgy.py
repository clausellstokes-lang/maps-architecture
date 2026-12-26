import re
def rd(p,lead):
    o={}
    for l in open(p,encoding='utf-8'):
        l=l.rstrip('\n')
        if not l or l.startswith('#'): continue
        if '/test/' not in l and '.test.ts' not in l: continue
        q=l.split(' | ')
        if lead and '.test.ts' not in q[0]: q=q[1:]
        if len(q)<3: continue
        o[(re.sub(r'^layout/test/','',q[0].strip()),q[1].strip()[:140])]=(q[2],q[-1])
    return o
g=rd('/tmp/claude-0/s/142475026878/scratchpad/gy-s16.txt',True)
j=rd('/home/user/maps-scratch/reds-j4a.txt',False)
b=rd('/home/user/maps-architecture/docs/validation/ribbon-switch-2026-12-25/reds-j3d.txt',False)
files={k[0] for k in j}
for k,v in sorted(j.items()):
    ing=k in g; inb=k in b
    print(('GY ' if ing else '-- ')+('J3 ' if inb else '-- '),k[0],'::',k[1][:120],'|',v[0][:110],'|',v[1], '|| GY:',g[k][0][:90] if ing and g[k][0][:60]!=v[0][:60] else '')
