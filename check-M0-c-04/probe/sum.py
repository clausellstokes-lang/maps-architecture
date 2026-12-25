# check/M0-c-04-close-s10 — reads census-third/ and census-own/ (the checker's records) against the builder's stores. python3 sum.py
import json,glob,os,collections
D='/home/user/maps-scratch/waves/check-M0-c-04/'; B='/home/user/maps-scratch/waves/build-c04s10/'
def store(p):
    out={}
    for f in glob.glob(p+'/*.json'):
        try: d=json.load(open(f))
        except Exception: continue
        out[d.get('name',os.path.basename(f))]=d
    return out
base,after=store(B+'census-base'),store(B+'census-after')
refused=lambda d: bool(d.get('threw')) or bool(d.get('bugs')) or 'stages' not in d
for part in ['census-third','census-own']:
    mine=store(D+part); viol=[]; notes=[]; n100=[]; forked=other=0; bywall=0; uns=collections.Counter(); short=0; ref=[]; differ=[]; same=0; cs=collections.Counter(); ns=collections.Counter(); l1=0; border=[]; landshort=[]
    for name,d in sorted(mine.items()):
        if refused(d):
            ref.append((name,(d.get('threw') or d.get('bugs')),'builder base: '+str((base.get(name) or {}).get('bugs','?'))+' after: '+str((after.get(name) or {}).get('bugs','?')))); continue
        a=after.get(name)
        if a and 'stages' in a:
            ok=all(x.get('edge')==y.get('edge') and x.get('wall')==y.get('wall') and x['n']==y['n'] and x['c']==y['c'] and x['short']==y['short'] and len(x['unserved'])==len(y['unserved']) for x,y in zip(d['stages'],a['stages'])) and len(d['stages'])==len(a['stages'])
            if ok: same+=1
            else: differ.append(name)
        L=d['line1']
        if L['nodesEndNotRecompute']>0 or not L['stage1Field'] or not L['stage1Set'] or not L['outwardSame']: viol.append((name,'LINE 1',L))
        if L['nodesT0NotS3']>0: l1+=1
        for st in d['stages']:
            if 'ribbon' in st and st['ribbon']!=st['ribbonDue']: viol.append((name,'ribbon mark',st['k'],st['ribbon'],st['ribbonDue']))
            for u in st['unserved']: uns[(st['k'],st['walled'],u[1])]+=1
            short+=st['short']
            if st['k']>=2 and st.get('leftTwice',0)>0:
                (viol if not st['walled'] else notes).append((name,'a vertex left twice','stage',st['k'],'walled' if st['walled'] else 'unwalled'))
            if st['k']>=2 and not st['walled'] and 'nMine' in st:
                if st['nMine']!=st['n']: viol.append((name,'LINE 4 count',st['n'],st['nMine']))
                if st.get('ribbon'):
                    cs[(d['kind'],st['c'],st['wallMainGates'])]+=1; ns[st['n']]+=1; n100.append((st['near100'],st['addedHa'],name))
                    if st['capped'] or st['shortHa']>0: landshort.append((name,st['shortHa']))
                    if st['offFrameM']<=40: border.append((name,st['offFrameM']))
                    if st.get('sourceEnclosureNot0',0)>0 or st['sourceIsT']: viol.append((name,'ribbon source',st.get('sourceEnclosureNot0'),st['sourceIsT']))
                for r in st.get('roads',[]):
                    bywall+=r['byWallM']
                    if r['endOffCm']>100: viol.append((name,r['id'],'end off the frame by cm',r['endOffCm']))
                    if r['forked']:
                        forked+=1
                        if r['fromClass'] not in ('primary','through') or r['fromStage']>=st['k'] or r['alongM'] is None or r['alongM']<60 or r['crossings']>0 or r['fromInside']: viol.append((name,r['id'],'forked start',r['fromClass'],r['fromStage'],r['alongM'],r['crossings'],r['fromInside']))
                        if r['offFrameM']<500 and st['deepestStartOffFrameM']>=500: viol.append((name,r['id'],'forked start off the frame m',r['offFrameM'],'deepest',st['deepestStartOffFrameM']))
                    else: other+=1
            elif st['k']>=2:
                for r in st.get('roads',[]):
                    if r['endOffCm']>100: viol.append((name,r['id'],'end off the frame by cm',r['endOffCm']))
    n100.sort()
    print('==',part,len(mine),'towns; refused',len(ref))
    for r in ref: print('   REFUSED',r)
    print('   against the builder\'s after-store: same edges, walls, counts on',same,'; differ on',differ)
    print('   T as S5 began differs from S3\'s on',l1,'towns; violations',len(viol))
    for v in viol[:40]: print('   VIOLATION',v)
    for v in notes[:20]: print('   note',v)
    print('   later roads of unwalled stages: forked',forked,'other',other,'; metres within 80 m outside the wall beyond the first 60 m:',bywall)
    print('   ribbons: n',dict(ns),'(kind, c, last wall\'s main gates):',dict(cs))
    if n100: print('   near100 least',n100[0],'median',n100[len(n100)//2][0],'most',n100[-1][0])
    print('   unserved (stage, walled, why):',dict(uns),'short',short,'; land short',landshort,'; suburb within 40 m of the border (S15\'s):',border)
bb=sum(1 for d in base.values() if refused(d)); aa=sum(1 for d in after.values() if refused(d))
print('builder stores: base',len(base),'refused',bb,[n for n,d in base.items() if refused(d)],'after',len(after),'refused',aa,[n for n,d in after.items() if refused(d)])
