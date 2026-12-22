# REFUTER 3: the two SHADOW rows read from the arena dump alone: for each host u-w of level <= n crossing the band, the
# vertices z joined to one end and not the other, nearer than 25 cm to u-w; every lattice seat (0.71) of the band; is the
# seat shadowed (z nearer than 25 to seat-farEnd), by how much; is z itself inside a band of the chain.
import json,math
import numpy as np
exec(open('/home/user/maps-scratch/a05r/ref3/chk_cuts.py').read().split("def tight(")[0].replace("HOTCM=float(sys.argv[2])","HOTCM=0.71"))
for l in open('/home/user/maps-scratch/a05r/ref3/b.jsonl'):
    r=json.loads(l)
    if r['key'] not in ('-7817/constructive/9463/way:5','8101/random/9365/way:b1'): continue
    V=r['verts']; n=r['level']; bands=[(tuple(s['pa']),tuple(s['pb'])) for s in r['segs']]
    nb={i:set() for i in range(len(V))}
    for u,w,_ in r['edges']: nb[u].add(w); nb[w].add(u)
    for row in r['res']:
        if row['v1']!='cut': continue
        seg=(tuple(row['seg'][0]),tuple(row['seg'][1])); print(r['key'],'seg',row['seg'],'walls',row['walls'])
        for u,w,lev in r['edges']:
            if lev>n: continue
            h=((V[u][0],V[u][1]),(V[w][0],V[w][1])); S=lattice_on(h); S=S[inband(S,seg)] if len(S) else S
            if len(S)==0: continue
            for a,b in ((u,w),(w,u)):
                zs=[z for z in nb[a] if z!=b and z not in nb[b] and float(d2ps(V[z][0],V[z][1],*h[0],*h[1]))<625]
                for z in zs:
                    d=np.sqrt(d2ps(V[z][0],V[z][1],S[:,0],S[:,1],V[b][0],V[b][1]))
                    zin=[i for i,bd in enumerate(bands) if inband(np.array([[V[z][0],V[z][1]]],dtype=float),bd)[0]]
                    print('   host',h,'L',lev,'band seats',len(S),'| z',V[z][:3],'joined to',V[a][:2],'dist to host %.2f'%math.sqrt(float(d2ps(V[z][0],V[z][1],*h[0],*h[1]))),'| seats shadowed',int((d<25).sum()),'unshadowed',int((d>=25).sum()),'| largest dist over shadowed %.2f'%(d[d<25].max() if (d<25).any() else -1),'| z level',V[z][2],'usable(level<=n or an edge<=n):',V[z][2]<=n or any(e[2]<=n for e in r['edges'] if z in e[:2]),'| z in bands',zin)
