import json,glob,collections,sys,statistics as S
D='/home/user/maps-scratch/waves/build-c04s9/out/'; v=sys.argv[1]
def key(r):
    f,c,s=r['town'].rsplit('-',2); return (f+' '+c if f in('r60','r3000') else f),int(s)
A=collections.defaultdict(list)
for f in glob.glob(D+v+'/*.json'):
    r=json.load(open(f)); k,s=key(r); A[k].append((s,r))
for which in (2,1):
    print('==== walls of stage',which)
    for k in sorted(A):
        T=sorted(A[k]); g=w=0; X=collections.defaultdict(list); turn=[]; L=M=0; far=0; near=[];n=0; per=[]
        for s,r in T:
            st=[x for x in r.get('stages',[]) if x['k']==which and 'gate' in x]
            if not st: continue
            st=st[0]; n+=1; g+=len(st['gate']); w+=len(st['water']); turn.append(st['turning'])
            for q in st['gate']:
                if q.get('off'): X['gate off'].append(s); continue
                if q['out']>10: X['gate outward'].append(f"{s} {q['id']} {q['out']}")
                bad=[(a,e) for a,e in zip(q['fl'],q['efl']) if a<100 and a<e-1]
                if bad: X['floor'].append(f"{s} {q['id']} {bad}")
            for q in st['water']:
                if q.get('off'): X['water off'].append(s)
                elif q['out']>10: X['water outward'].append(f"{s} {q['out']}")
            for c in st['corners']: X['corner>60'].append(f"{s} {c['t']} (bank {c['bankM']} m, frame {c.get('frameM')} m)")
            if st['bank12']: X['bank<12m'].append(f"{s} {st['bank12']} laid {st.get('bankLaid')}")
            o=[z for z in st['off'] if 'graze' not in z]
            if o: X['street off'].append(f"{s} {len(o)}{'' if not st.get('course') else '/'+str(st['course']['furtherCrossings'])}")
            c=st.get('course')
            if c and not c['laid']: X['traced'].append(f"{s}: {c['why'][:60]}")
            if st['nearM']<60: X['gates<60m'].append(f"{s} {st['nearM']} {st['pair']}")
            nu=[z for z in r['nudges']]; z=nu[which-1] if len(nu)>=which else None
            if z and 'len' in z:
                L+=z['len']; M+=z['moved']; far=max(far,z['far'])
                if z['len'] and z['moved']/z['len']>0.03: X['nudge>3%'].append(f"{s} {100*z['moved']/z['len']:.1f}%")
                if z['far']>500: X['nudge>5m'].append(f"{s} {z['far']/100} m")
                if z['lost']: X['nudge lost'].append(s)
        if n: print(f"{k}: {n} walls, {g} gates, {w} water; turning median {S.median(turn)} most {max(turn)}; nudge pooled {100*M/max(L,1):.2f}% far {far/100} m"); [print('    ',a,len(b),b) for a,b in X.items()]
