"""python3 final.py <base> <variant> <list> [table.tsv]: the count of (e) for a variant, one line a town in the table"""
import json,sys,os,math,collections
sys.path.insert(0,'/home/user/maps-scratch/waves/trial')
from besidesw import pairs
from shapely.geometry import LineString,Point,Polygon
b,v,l=sys.argv[1:4]; T=[t.replace(' ','-') for t in open(l).read().split('\n') if t]; tab=[]; miss=[]; refused=[]; ends=[]; tot=collections.Counter(); why=collections.Counter(); s5=[]; twice=[]; unex=[]; kinds=collections.defaultdict(collections.Counter); rk=collections.defaultdict(lambda:[0,0,0])
W=[(45,150),(100,400),(130,400)]
for t in T:
    f=f'{v}/{t}.jsonl'
    if not os.path.exists(f): miss.append(t); continue
    d=json.loads(open(f).readlines()[-1]); k=t.rsplit('-',1)[0]; kinds[k]['towns']+=1
    if 'net' not in d: refused.append((t,d.get('thrown') or d.get('log'))); continue
    if d['log']: refused.append((t,d['log']))
    row=[t]
    for w,L in W:
        p=pairs(d,w*100,L,w*100*8/3) if d['walls'] else []; m=sum(q[0] for q in p); row+=[len(p),m]; tot[f'{w} towns']+=bool(p); tot[f'{w} pairs']+=len(p); tot[f'{w} m']+=m; kinds[k][f'{w} towns']+=bool(p); kinds[k][f'{w} m']+=m
        if w==130: tot['130 pairs with a road of the last stage']+=sum(len(d['stages']) in(q[1],q[2]) for q in p)
    g=[]
    for s in d['stages']:
        if s['walled']:
            have=sum(len(w['main']) for w in d['walls'] if w['stage']==s['k']); ask=max(s['n'],len(s['crossings'])); g.append(f'{have}/{ask}'); tot[f"wall {s['k']} stand"]+=have; tot[f"wall {s['k']} asked"]+=ask; tot[f"wall {s['k']} short towns"]+=have<ask
        for u in s['unserved']: why[f"stage {s['k']} {'walled' if s['walled'] else 'last'} {u}"]+=1
        tot['short of last stages' if not s['walled'] else 'short of walled']+=s['short']
    off=sum(w['off'] for w in d['walls']); tot['streets off a gate']+=off; tot['main roads m']+=round(sum(LineString(w['pts']).length for w in d['net'] if w['c'] in('primary','through') and len(w['pts'])>1)/100)
    M=[dict(id=w['id'],s=w['stage'],pts=[tuple(p) for p in w['pts']]) for w in d['ways'] if len(w['pts'])>1]; by={w['id']:w for w in M}
    n=0; starts=[]
    for c in d.get('cands') or []:
        if c['t']!='laid': continue
        w=by[c['way']]; w['pts']=w['pts'] if math.dist(w['pts'][0],(c['from']['at']['x'],c['from']['at']['y']))<=math.dist(w['pts'][-1],(c['from']['at']['x'],c['from']['at']['y'])) else w['pts'][::-1]
        if not c['to']: continue
        z,q=w['pts'][-1],w['pts'][-2]; a=[]
        for o in M:
            for h,y in enumerate(o['pts']):
                if y==z and o is not w:
                    for e in(h-1,h+1):
                        if 0<=e<len(o['pts']):
                            u=(q[0]-z[0],q[1]-z[1]); x=(o['pts'][e][0]-z[0],o['pts'][e][1]-z[1]); a.append(math.degrees(abs(math.atan2(u[0]*x[1]-u[1]*x[0],u[0]*x[0]+u[1]*x[1]))))
        L=LineString(w['pts']); s0=L.project(Point(c['at']['x'],c['at']['y'])) if not c['forked'] else 0
        ends.append((round((L.length-s0)/100),round(min(a)) if a else -1,t,w['s'],c['to']['way'],'same way' if c['to']['way']==c['from']['way'] else '')); n+=1
    # two roads of a walled stage from one vertex
    J=collections.Counter()
    for w in M:
        if w['s']>=2: J[(w['s'],w['pts'][0])]+=1; J[(w['s'],w['pts'][-1])]+=1
    tw=sum(x-1 for (s,_),x in J.items() if x>1); tot['two later roads of a stage at one vertex']+=tw; rk[t]=tw
    ft=[0,0]
    for w in M:
        if w['s']<2 or not d['walls']: continue
        wl=[p for p in d['walls'] if p['stage']==w['s']]; wl=(wl or [p for p in d['walls'] if p['stage']<w['s']][-1:])
        if not wl: continue
        P=Polygon(wl[0]['ring']).buffer(0); near=LineString(w['pts']).difference(P).intersection(LineString(wl[0]['ring']+[wl[0]['ring'][0]]).buffer(4500))
        for p in d['walls']:
            for q in p['main']: near=near.difference(Point(q).buffer(8000))
        ft[0 if [p for p in d['walls'] if p['stage']==w['s']] else 1]+=near.length/100
    tot['foot m, walled stages']+=round(ft[0]); tot['foot m, last stage']+=round(ft[1]); tot['foot towns over 100 m']+=sum(ft)>100
    s5.append(d['ms'].get('S5',0)); mv=''
    if os.path.exists(f'{b}/{t}.jsonl'):
        a=json.loads(open(f'{b}/{t}.jsonl').readlines()[-1]); mv='same' if json.dumps(a.get('net'))==json.dumps(d['net']) and json.dumps(a.get('walls'))==json.dumps(d['walls']) else 'moved'; tot[mv]+=1; kinds[k][mv]+=1
        ev=collections.Counter(c['t'] for c in d.get('cands') or [] if c['t'] in('side','none','r3','fork'))
        if v!=b and mv=='moved' and not ev: unex.append(t)
        if mv=='same' and ev: tot['same though asked']+=1
        mv+=' '+' '.join(f'{x}{y}' for x,y in ev.items())
    tab.append(row+[' '.join(g),' '.join(u for s in d['stages'] for u in s['unserved']) or '-',n,off,tw,round(sum(ft)),d['ms'].get('S5'),mv])
print('==',v,'towns',len(tab),'missing',miss,'refused',refused); print(dict(tot)); print('left out',dict(why)); s5.sort(); print('S5 ms: median',s5[len(s5)//2],'p90',s5[int(.9*len(s5))],'max',s5[-1],'sum s',round(sum(s5)/1000))
ends.sort(); 
if ends: print('roads that end on another',len(ends),'in',len({e[2] for e in ends}),'towns; by stage',dict(collections.Counter(e[3] for e in ends)),'; m along the road from its gate: least',ends[0][0],'median',ends[len(ends)//2][0],'most',ends[-1][0],'; angle least',min(e[1] for e in ends),'median',sorted(e[1] for e in ends)[len(ends)//2]); print('  ',ends)
print('moved with no reason:',unex)
for k,c in kinds.items(): print('  ',k,dict(c))
if len(sys.argv)>4: open(sys.argv[4],'w').write('\t'.join('town,pairs45,m45,pairs100,m100,pairs130,m130,gates stand/asked by wall,left out,ends on another,streets off a gate,left one vertex,m at the foot of a wall,S5 ms,against base'.split(','))+'\n'+''.join('\t'.join(map(str,r))+'\n' for r in tab))
