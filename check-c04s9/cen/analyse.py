#!/usr/bin/env python3
# analyse.py — reads the closing check's census (out-tree, out-base) beside the builder's records (b-s5 the base, n1-s5, n2-s5).
import json,glob,collections,statistics as S,sys
W='/home/user/maps-scratch/waves/check-c04s9/cen/'; BO='/home/user/maps-scratch/waves/build-c04s9/out/'
def load(d):
    out={}
    for f in glob.glob(d+'/*.json'):
        r=json.load(open(f)); out[':'.join(r['town'].rsplit('-',2))]=r
    return out
T=load(W+'out-tree'); Bm=load(W+'out-base'); BB=load(BO+'b-s5'); N1=load(BO+'n1-s5'); N2=load(BO+'n2-s5')
L={n:[l.strip() for l in open(W+'list-'+n) if l.strip()] for n in 'ABCD'}
fam=lambda t: (lambda f,c,s: f+':'+c if f in('r60','r3000') else f)(*t.split(':'))
seed=lambda t:int(t.split(':')[2])
order=lambda ts: sorted(ts,key=lambda t:(fam(t),seed(t)))
print('== 0. records: tree',len(T),'of',sum(len(v) for v in L.values()),'| base (mine)',len(Bm),'of',len(L['C']))
missing=[t for n in 'ABCD' for t in L[n] if t not in T]; print('   no record:',missing)
print('   crashes (not REFUSED):',[(t,r.get('why','')[:150],r.get('stack','')[:300]) for t,r in T.items() if not r['ok'] and not r.get('why','').startswith('REFUSED')])
print('== 1. refusals (S1-S5 whole)')
base=lambda t: BB.get(t) or Bm.get(t)
for n,name in (('A','the 28 the base refuses'),('B','every third of the others'),('C','my own 40'),('D','named towns')):
    ts=[t for t in L[n] if t in T]; ref=[t for t in ts if not T[t]['ok']]; bref=[t for t in ts if base(t) and not base(t)['ok']]
    print(f'  list {n} ({name}): {len(ts)} towns; base refuses {len(bref)}, tree refuses {len(ref)}')
    for t in order(ref): print('     TREE REFUSES',t,'| base:', 'refused' if base(t) and not base(t)['ok'] else ('ok' if base(t) else 'no base record'),'|',T[t]['why'][:230])
    for t in order(bref):
        if t in ref: continue
        if n!='A': print('     base refused, tree builds:',t,'|',base(t)['why'][:120])
rise=[t for t in T if not T[t]['ok'] and base(t) and base(t)['ok']]; print('  RISE (refused on the tree, built on the base):',order(rise))
print('== 2. against the builder\'s records (n2 where it has the town, else n1)')
same=0; diff=[]; fields=('n','c','picks','roads','short','redraws','unserved','folded','capped','landHa','ownHa','gates','depCm','turning','nearM','farM','edgeCorner','twice')
cnt=collections.Counter()
for t in order(T):
    b=N2.get(t); src='n2'
    if b is None: b=N1.get(t); src='n1'
    if b is None: cnt['none']+=1; continue
    cnt[src]+=1; a=T[t]; d=[]
    if a['ok']!=b['ok']: d.append(f"ok {a['ok']} / {b['ok']}")
    if not a['ok'] and not b['ok'] and a.get('why','')[:60]!=b.get('why','')[:60]: d.append('why')
    sa=a.get('stages',[]); sb=b.get('stages',[])
    if len(sa)!=len(sb): d.append(f'stages {len(sa)}/{len(sb)}')
    for x,y in zip(sa,sb):
        for f in fields:
            if f in x and f in y and x[f]!=y[f]: d.append(f"k{x['k']} {f} {x[f]} / {y[f]}")
        if 'gate' in x and 'gate' in y:
            if [g.get('at') for g in x['gate']]!=[g.get('at') for g in y['gate']]: d.append(f"k{x['k']} gate points")
            if [g.get('way') for g in x['gate']]!=[g.get('way') for g in y['gate']]: d.append(f"k{x['k']} gate ways")
        cx,cy=x.get('course'),y.get('course')
        if cx is not None and cy is not None:
            if (cx['laid'],cx['why'])!=(cy['laid'],cy['why']): d.append(f"k{x['k']} course {cx['laid']} {str(cx['why'])[:60]} / {cy['laid']} {str(cy['why'])[:60]}")
            elif cx['furtherCrossings']!=cy['furtherCrossings']: d.append(f"k{x['k']} furtherCrossings {cx['furtherCrossings']} / {cy['furtherCrossings']} ({src})")
            if len(cx['held'])!=len(cy['held']): d.append(f"k{x['k']} held {len(cx['held'])}/{len(cy['held'])}")
    if a.get('roadsAll')!=b.get('roadsAll'): d.append('roadsAll')
    if d: diff.append((t,src,d))
    else: same+=1
print('  compared',dict(cnt),'| equal in every field read:',same,'| differ:',len(diff))
for t,src,d in diff: print('   DIFF',t,src,d[:8])
print('== 3. the lines on the towns (tree records)')
X=collections.defaultdict(list); un=collections.defaultdict(collections.Counter); unb=collections.defaultdict(collections.Counter); roads=collections.Counter(); outr=0; short=collections.Counter()
for t in order(T):
    r=T[t]; st=r.get('stages',[]); K=len(st)
    for s in st:
        if s['k']<2: continue
        roads[fam(t)]+=s['roads']; outr+=s.get('outRoads',0)
        for u in s['unserved']: un[fam(t)][u]+=1
        if s.get('twice'): X['a later road passes through its edge more than once'].append(f"{t} k{s['k']} {s.get('through')}")
        if s['walled'] and s.get('outRoads'): X['outside road on a walled stage'].append(f"{t} k{s['k']}")
        if not s['walled'] and s.get('minGapDeg') is not None and s['minGapDeg']<s['floorDeg']-0.011: X['unwalled: a road nearer than the floor'].append(f"{t} k{s['k']} {s['minGapDeg']} < {s['floorDeg']}")
        if s['walled'] and s.get('minApartM') is not None and s['minApartM']<=100: X['walled: a laid road within 100 m of a crossing or another'].append(f"{t} k{s['k']} {s['minApartM']} m")
        if s['walled'] and s.get('prevOut'): X['walled: points of the wall before outside the edge'].append(f"{t} k{s['k']} {s['prevOut']}")
        if s['walled'] and s.get('edgeCorner',0)>60: X['walled: outward corner of the edge over 60'].append(f"{t} k{s['k']} {s['edgeCorner']}")
        if not s['walled'] and s.get('farM',0)>200: X['unwalled: edge more than 200 m beyond the last wall'].append(f"{t} k{s['k']} {s['farM']} m")
        if s['short'] and not s.get('capped'): X['short on a stage that is not capped'].append(f"{t} k{s['k']} {s['short']}"); short[fam(t)]+=s['short']
        if s['walled'] and 'gates' in s and s['gates']!=s['c']+s['roads']: X['walled: gates != crossings + roads laid'].append(f"{t} k{s['k']} gates {s['gates']} c {s['c']} roads {s['roads']} n {s['n']}")
        if 'gate' in s and any(g.get('off') or g.get('onRoad') is False for g in s['gate']): X['a gate off the committed wall or off its road'].append(f"{t} k{s['k']}")
        if s.get('landHa') is not None and abs(s['landHa']-s['ownHa'])>0.26 and not s.get('capped'): X['set land != threshold land by more than a cell'].append(f"{t} k{s['k']} land {s['landHa']} own {s['ownHa']} ask {s['askHa']}")
    b=base(t)
    if b:
        for s in b.get('stages',[]):
            if s['k']>=2:
                for u in s['unserved']: unb[fam(t)][u]+=1
for k,v in X.items(): print(f'  {k}: {len(v)}'); [print('      ',x) for x in v[:60]]
print('  unserved by reason, tree:',{k:dict(v) for k,v in un.items()}); print('  unserved by reason, base (same towns that built):',{k:dict(v) for k,v in unb.items()})
print('  roads laid on later stages:',dict(roads),'| outside:',outr)
print('  stages that leave more unserved than the base:')
for t in order(T):
    b=base(t)
    if not b or not b['ok'] or not T[t]['ok']: continue
    for x,y in zip(T[t]['stages'],b['stages']):
        if len(x['unserved'])>len(y['unserved']): print('      ',t,f"k{x['k']}",x['unserved'],'/ base',y['unserved'])
print('== 4. the wall\'s bars')
CITY=('flat','river','r60:default','r60:coarse','r3000:default','r3000:coarse')
for which in (2,1):
    print(' ---- walls of stage',which,'(CITY)')
    tot=collections.Counter()
    for F in CITY:
        ts=[t for t in order(T) if fam(t)==F]; E=collections.defaultdict(list); turn=[]; n=g=w=0; Ln=Mv=0; far=0; laid=0
        for t in ts:
            r=T[t]; st=[x for x in r.get('stages',[]) if x['k']==which and 'gate' in x]
            if not st: continue
            s=st[0]; n+=1; g+=len(s['gate']); w+=len(s['water']); turn.append(s['turning']); sd=seed(t)
            c=s.get('course'); held=[h for h in (c or {}).get('held',[])]
            if c:
                if c['laid']: laid+=1
                else: E['traced, not on its course'].append(f"{sd}: {str(c['why'])[:110]}")
            for q in s['gate']:
                if q.get('off'): E['gate off the chain'].append(f"{sd} {q['id']}"); continue
                bad=[(d,a,e) for d,a,e in zip((5,15,70),q['fl'],q['efl']) if a<100 and a<e-1]
                if bad: E['gate floor angle under 100 where the edge is not'].append(f"{sd} {q['id']} {bad}")
                if q['out']>10: E['road gate outward over 10'].append(f"{sd} {q['id']} {q['out']}{'' if c is None else (' laid' if c['laid'] else ' TRACED')} held={json.dumps(held)[:160]}")
            for q in s['water']:
                if q.get('off'): E['water gate off the chain'].append(f"{sd} {q['id']}")
                elif q['out']>10: E['water gate outward over 10'].append(f"{sd} {q['id']} {q['out']} held={json.dumps(held)[:120]}")
            if s.get('waterGatesReported') is not None and s['waterGatesReported']!=len(s['water']): E['water gates: arena != report'].append(f"{sd} {len(s['water'])}/{s['waterGatesReported']}")
            for cn in s['corners']: E['outward corner over 60' + ('' if (cn['bankM'] is not None and cn['bankM']<=1) else ' NOT at a bank point')].append(f"{sd} {cn['t']} deg, bank {cn['bankM']} m, frame {cn['frameM']} m, gate {cn['gate']}")
            if s['bank12']: E['vertex within 12 m of a bank point'].append(f"{sd} {s['bank12']}")
            if s['off'] or (c and c['furtherCrossings']): E['ways through the wall off a gate (mine / the report)'].append(f"{sd} {len(s['off'])}/{None if not c else c['furtherCrossings']} {s['off'][:4]}")
            if s['nearM'] is not None and s['nearM']<60: E['two gates nearer than 60 m (Q299)'].append(f"{sd} {s['nearM']} m {s['pair']}")
            walled=[x for x in r['stages'] if x.get('walled') and ('gate' in x)]
            idx=[x['k'] for x in r['stages'] if x.get('walled')].index(which) if which in [x['k'] for x in r['stages'] if x.get('walled')] else None
            z=r['nudges'][idx] if idx is not None and idx<len(r['nudges']) else None
            if z and 'len' in z:
                Ln+=z['len']; Mv+=z['moved']; far=max(far,z['far'])
                if z['len'] and z['moved']/z['len']>0.03: E['over 3 % of the length moved under the nudge'].append(f"{sd} {100*z['moved']/z['len']:.1f} %")
                if z['far']>500: E['a place beyond 5 m under the nudge'].append(f"{sd} {z['far']/100} m")
                if z['lost']: E['the nudged edge gets no course'].append(f"{sd} {z['lost']}")
            elif z: E['no course (nudge not read)'].append(f"{sd} {str(z.get('why'))[:60]}")
        if n:
            print(f"  {F}: {n} walls ({laid} on their course), {g} gates, {w} water gates; turning median {S.median(turn)} most {max(turn)}; nudge pooled {100*Mv/max(Ln,1):.2f} % farthest {far/100} m")
            for a,b in sorted(E.items()): print('      ',a,len(b),b[:40])
            tot['walls']+=n; tot['len']+=Ln; tot['moved']+=Mv
    print(f"  pooled over CITY: {tot['walls']} walls, nudge {100*tot['moved']/max(tot['len'],1):.3f} %")
print('== 5. first walls, tree against base, gate for gate')
eq=ne=0
for t in order(T):
    b=base(t)
    if not b or 'stages' not in b or 'stages' not in T[t] or not T[t]['stages'] or not b['stages']: continue
    x,y=T[t]['stages'][0],b['stages'][0]
    if 'gate' not in x or 'gate' not in y: continue
    if [q.get('at') for q in x['gate']]==[q.get('at') for q in y['gate']] and x['turning']==y['turning']: eq+=1
    else: ne+=1; print('   FIRST WALL DIFFERS',t)
print('  equal',eq,'differ',ne)
print('== 6. named towns')
for t in ['r3000:default:22','r3000:default:11','r60:coarse:197','river+g:default:16','r3000+g:default:1','hill200+d:default:3','r60+d:default:9','r60:coarse:1','r3000:default:1','river:default:9','river:default:16','r60:coarse:242','r60:default:156','river30:default:9']:
    r=T.get(t)
    if not r: print('  ',t,'no record'); continue
    print('  ',t,'OK' if r['ok'] else 'REFUSED '+r['why'][:120])
    for s in r.get('stages',[]):
        if s['k']>=2: print('       ',{k:s.get(k) for k in ('k','walled','n','c','picks','roads','outRoads','short','redraws','unserved','gates','nearM','pair','farM','minGapDeg','floorDeg','minApartM')}, 'course',(s.get('course') or {}).get('laid'),str((s.get('course') or {}).get('why'))[:90],'further',(s.get('course') or {}).get('furtherCrossings'))
