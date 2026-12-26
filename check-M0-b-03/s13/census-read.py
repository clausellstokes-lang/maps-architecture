#!/usr/bin/env python3
# Reads the checker's census (census/*.jsonl, edges/*.jsonl, timing/*.jsonl) into the figures of LINE 7 (c). Prints markdown.
import json,glob,os,collections
D='/home/user/maps-scratch/waves/check-M0-b-03/s13'
def load(pat):
    R={}
    for f in sorted(glob.glob(pat)):
        n=os.path.basename(f)[:-6]
        rc=f[:-6]+'.rc'
        lines=[l for l in open(f).read().split('\n') if l.strip()]
        if not lines: continue
        R[n]=(json.loads(lines[-1]), open(rc).read().split()[0] if os.path.exists(rc) else 'no rc')
    return R
C=load(D+'/census/*.jsonl')
missing=[os.path.basename(f)[:-3] for f in glob.glob(D+'/census/*.rc') if os.path.basename(f)!='census.rc' and (open(f).read().split()[0]!='0' or os.path.basename(f)[:-3] not in C)]
print('jobs with a record:',len(C),'; jobs with a non-zero exit or no record:',missing)
bad=[n for n,(r,rc) in C.items() if 's8' not in r]
print('towns without S8 (thrown or none):',[(n,C[n][0].get('thrown',C[n][0].get('none'))) for n in bad])
def fam(n): return n.split('-new-')[-1].rsplit('-',1)[0]
city={n:r for n,(r,rc) in C.items() if n.startswith('city-new-') and 's8' in r}
print('\n## the cities, switched (',len(city),')')
print('| town | S8 s | quarters | blocks | block land ha | over 7 000 m2 | their land ha | unresolved n, ha | no edge | far | refused | commit took | commit lines | lost | unread | off-rings, across-tip | most | S9 beyond, drift, refused | bugs |')
print('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')
tot=collections.Counter(); thirty=collections.Counter()
for n,r in city.items():
    un=r['byHow'].get('unresolved',[0,0]); s9=r.get('s9',{})
    off=sum(v for k,v in r['why'].items() if k.endswith(':off-rings')); acr=sum(v for k,v in r['why'].items() if k.endswith(':across-tip'))
    lost=r.get('warnD',{}).get('W_BLOCK_SEED_LOST',0); unread=r.get('warnD',{}).get('W_BLOCK_EDGE_UNREAD',0)
    print(f"| {r['kind']} {r['seed']} | {r['s8']} | {r['districts']} | {r['blocks']} | {r['ha']} | {r['big']} | {r['bigHa']} | {un[0]}, {un[1]} | {r['noEdge']} | {len(r['farRoad'])} | {len(r['refused'])} | {r['commit']} | {len(r.get('commitLines',[]))} | {lost} | {unread} | {off}, {acr} | {r['most']} | {s9.get('beyond')}, {s9.get('driftBeyond')}, {s9.get('refused')} | {len(r['bugs'])} |")
    for k,v in (('towns',1),('blocks',r['blocks']),('ha',r['ha']),('big',r['big']),('bigHa',r['bigHa']),('unN',un[0]),('unHa',un[1]),('refused',len(r['refused'])),('commit',r['commit']),('commitLines',len(r.get('commitLines',[]))),('lost',lost),('unread',unread),('off',off),('acr',acr),('beyond',s9.get('beyond',0)),('drift',s9.get('driftBeyond',0)),('s9refused',s9.get('refused',0)),('bugs',len(r['bugs'])),('far',len(r['farRoad'])),('noEdge',r['noEdge']),('landless',r.get('landless',0))):
        tot[k]+=v
        if r['kind']!='fusion' and not r['kind'].endswith('3000c'): thirty[k]+=v
    # the unresolved faces that are over 7 000 m2, for the share without them
    big_un=sum(a for a,_,_ in r['unresolved'] if a>7000)/1e4
    tot['bigUnHa']+=big_un
    if r['kind']!='fusion' and not r['kind'].endswith('3000c'): thirty['bigUnHa']+=big_un
print('\nall',dict(tot)); print('the thirty (without fusion 3 and the two relief-3000 coarse)',dict(thirty))
if thirty['ha']:
    print(f"THE 5 % BAR over the thirty: {thirty['bigHa']:.2f} of {thirty['ha']:.2f} ha = {100*thirty['bigHa']/thirty['ha']:.2f} %; without the unresolved faces over 7 000 m2 ({thirty['bigUnHa']:.2f} ha): {100*(thirty['bigHa']-thirty['bigUnHa'])/(thirty['ha']-thirty['bigUnHa']):.2f} % of the land that was cut, {100*(thirty['bigHa']-thirty['bigUnHa'])/thirty['ha']:.2f} % of all block land")
print('\n## S9: the blocks beyond the bound, by name')
for n,r in city.items():
    for m in r.get('s9',{}).get('misses',[]): print(f"- {r['kind']} {r['seed']}: {m[:330]}")
print('\n## commit lines (must be none)'); 
for n,r in city.items():
    for l in r.get('commitLines',[]): print('-',n,l)
print('\n## the arena ladder on the relief-3000 family at CITY (unresolved faces)')
for n,(r,rc) in C.items():
    if n.startswith('city-arena-') and 's8' in r:
        new=city.get(n.replace('-arena-','-new-'))
        print(f"- {r['kind']} {r['seed']}: arena S8 {r['s8']} s, unresolved {r['byHow'].get('unresolved',[0,0])} {[(a,x,y) for a,x,y in r['unresolved']]}, refused {len(r['refused'])}, blocks {r['blocks']}; switched: unresolved {new['byHow'].get('unresolved',[0,0]) if new else '?'} {[(a,x,y) for a,x,y in new['unresolved']] if new else ''}")
print('\n## the pairs at the test size (same cells): arena, switched, and the base tree (old ladder)')
P=collections.defaultdict(dict)
for n,(r,rc) in C.items():
    if n.startswith('pair-') and 's8' in r:
        form=n.split('-')[1]; P[(r['kind'],r['seed'])][form]=r
rows={'towns':lambda r:1,'refused':lambda r:len(r['refused']),'unresolved':lambda r:len(r['unresolved']),'commit':lambda r:r['commit'],'s9 beyond':lambda r:r['s9']['beyond'],'s9 drift':lambda r:r['s9']['driftBeyond'],'s9 refused':lambda r:r['s9']['refused'],'blocks':lambda r:r['blocks'],'lanes':lambda r:r['lanes'],'lane km':lambda r:r['laneKm'],'big':lambda r:r['big'],'court':lambda r:r['inner'].get('court',0),'rear':lambda r:r['inner'].get('rear_plots',0),'back lane':lambda r:r['inner'].get('back_lane',0),'alley':lambda r:r['inner'].get('through_alley',0),'four arms':lambda r:r['four'],'dead ends':lambda r:r['dead'],'sharp':lambda r:r['form2']['sharp'],'curved':lambda r:r['form2']['curved'],'straight':lambda r:r['form2']['straight'],'street sharp':lambda r:r['form2']['streetSharp'],'small<600':lambda r:r['small6'],'small<400':lambda r:r['small4'],'s8 s':lambda r:r['s8'],'bugs':lambda r:len(r['bugs'])}
full=[k for k,v in P.items() if all(f in v for f in ('new','arena'))]
same=sum(P[k]['new']['rootS6']==P[k]['arena']['rootS6'] for k in full)
print(len(full),'paired towns; the same S6 root in',same)
print('| row | base tree (old ladder) | arena ladder, this tree | switched | change against the arena |'); print('|---|---|---|---|---|')
for name,g in rows.items():
    a=sum(g(P[k]['arena']) for k in full); b=sum(g(P[k]['new']) for k in full); c=sum(g(P[k]['base']) for k in full if 'base' in P[k]); nb=sum(1 for k in full if 'base' in P[k])
    print(f"| {name} | {c:.1f} ({nb} towns) | {a:.1f} | {b:.1f} | {('%+.1f %%' % (100*(b/a-1))) if a else '-'} |")
print('refused districts by town, any form:',[(k,f,P[k][f]['refused']) for k in P for f in P[k] if P[k][f]['refused']])
print('\n## every recorded edge against the exact region of its face on the finished map (edges/dist-*.jsonl; the probe edges2.mts of this seat)')
E=load(D+'/edges/dist-*.jsonl'); te=collections.Counter(); mx=0
print('| town | blocks | pieces | equal | differ | farthest cm | over 1 cm | over 27 cm | over 73.5 cm | no finished part |'); print('|---|---|---|---|---|---|---|---|---|---|')
for n,(r,rc) in E.items():
    d=r['distCm']
    for k in ('blocks','pieces','equal','noEdge','landless'): te[k]+=r[k]
    te['differ']+=len(r['differ']); te['towns']+=1; te['over1']+=d['over1']; te['over27']+=d['over27']; te['over73']+=d['over73']; te['none']+=d['none']
    fin=[x for x in [d['max']] if x is not None]; mx=max(mx,*(fin or [0]))
    print(f"| {r['kind']} {r['seed']} | {r['blocks']} | {r['pieces']} | {r['equal']} | {len(r['differ'])} | {d['max']} | {d['over1']} | {d['over27']} | {d['over73']} | {d['none']} |")
    if d['over27'] or d['none']:
        for x in r['differ']: print('   -',x)
print(dict(te),'farthest',mx)
print('\n## the time bar, cold and alone')
for f in sorted(glob.glob(D+'/timing/*.jsonl')):
    r=json.loads(open(f).read().strip().split('\n')[-1]); print(os.path.basename(f), r['kind'], r['seed'], 'S8', r['s8'], 's')
