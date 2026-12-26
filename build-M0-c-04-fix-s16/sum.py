import json,sys,glob
D='/home/user/maps-scratch/waves/build-M0-c-04-fix-s16/'
def load(d):
    r={}
    for f in sorted(glob.glob(d+'/r-*.jsonl')):
        for l in open(f):
            x=json.loads(l); r[json.dumps(x['o'],sort_keys=True)]=x
    return r
a=load('/home/user/maps-scratch/waves/build-M0-c-04-fix-s14/c2'); b=load(D+sys.argv[1])
name=lambda o:' '.join(str(o.get(k)) for k in('fix','seed','widthM','area') if o.get(k) is not None)+(' centre' if 'centre' in o else '')
print(len(b),'towns; refused',[(name(x['o']),x.get('bugs') or x.get('threw','')[:200]) for x in b.values() if x.get('bugs') or 'threw' in x])
print('base refused',[(name(a[k]['o']),a[k].get('bugs')) for k in b if a.get(k,{}).get('bugs')])
two=[x for x in b.values() if x.get('walls')==2]; sh=[x for x in two if x.get('shared') and x['shared']['st']]; fb=[x for x in two if x.get('shared') and not x['shared']['st'] and x['shared']['why']]
print('two walls',len(two),'share',len(sh),'more than one',sum(len(x['shared']['st'])>1 for x in sh))
print('fall back:'); [print('  ',name(x['o']),x['shared'],'near',x['nearOff'],'least',x['least'],x['stages'][1].get('course')) for x in fb]
w=[y for x in sh for s in x['shared']['st'] for y in s[1:]]; print('wedges',min(w),max(w),'lengths',sorted(s[0] for x in sh for s in x['shared']['st']))
r=sorted((x['ratio'],name(x['o'])) for x in sh); print('ratio shared',r[:6],r[-4:])
r=sorted((x['ratio'],name(x['o'])) for x in two if x not in sh); print('ratio others',r[:4],r[-4:])
print('added',sorted(x['shared']['added'] for x in sh))
city=[x for x in two if 'walled' not in x['o']]
print('pieces least ha',sorted((p[0],name(x['o'])) for x in city for p in x['pieces'])[:6],'without a gate',[(name(x['o']),x['pieces']) for x in city if any(p[1]==0 or p[2]==0 for p in x['pieces'])],'more pieces',[(name(x['o']),x['pieces']) for x in city if len(x['pieces'])>1])
print('waists',[(name(x['o']),x['shared']['waists']) for x in two if x.get('shared') and x['shared']['waists']])
print('gates short',[(name(x['o']),s['k'],s['n'],s['mains'],s['c'],s['unserved'],len(x.get('shared',{}).get('st',[]))) for x in b.values() if 'stages' in x for s in x['stages'][1:] if s['walled'] and s['mains']+sum(1 for _ in x.get('shared',{}).get('st',[]))<s['n']])
print('water gates',sum(s['water'] for x in two for s in x['stages'][1:]),'loose>8',[(name(x['o']),x['loose']) for x in two if any(q>8 for q in x['loose'])])
print('foot',sum(x.get('foot',0) for x in b.values()),'roads',sum(x.get('roadM',0) for x in b.values()),'worst',sorted([(x.get('foot',0),name(x['o'])) for x in b.values()])[-6:])
u=lambda r:sum(len(s['unserved'])+s['short'] for x in r if 'stages' in x for s in x['stages'][1:])
ks=[k for k in b if k in a and 'stages' in a[k] and 'stages' in b[k]]; print('unserved or short: base',u([a[k] for k in ks]),'tree',u([b[k] for k in ks]),'of',len(ks)); print('identical',sum(a[k]['dig']==b[k]['dig'] for k in ks))
ms=[x['ms'] for x in b.values()]; print('ms base',sum(a[k]['ms'] for k in ks)/max(1,len(ks)),'tree',sum(b[k]['ms'] for k in ks)/max(1,len(ks)))
