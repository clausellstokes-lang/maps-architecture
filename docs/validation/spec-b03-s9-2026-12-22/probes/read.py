import json,glob,collections,os
for f in sorted(glob.glob('/home/user/maps-scratch/es/out/*-city.json')):
    r=json.load(open(f)); print('==',os.path.basename(f),'ms',round(r['msAll']/1000),'blocks',len(r['blocks']),'refused',r['refused'],'bugs',len(r['bugs']))
    n=r['needle']; print(' needle reads',r['needleReads'],'served needle',sum(x['served']>0 for x in n),'served refused',[x for x in n if x['served']<0],'exact needle',sum(x['exact']>0 for x in n),'disagree',sum((x['served']>0)!=(x['exact']>0) for x in n), 'exact refused',sum(x['exact']<0 for x in n))
    print(' face reads',r['faceReads'],'refused',r['faceRefused'],'seed reads',r['seedReads'],'refused',r['seedRefused'])
    print(' outcomes',r['outcomes'],'warn',r['warnings'],'cross',len(r['cross']))
    print(' plans fail',{k:v for k,v in r['plans'].items() if 'E_' in k},'ends',collections.Counter((x['why'],x['holed'],x['end']) for x in r['planFail'] if x['at']==0))
    s=r['s8s9']; print(' s8s9',{k:v for k,v in s.items() if k not in('misses','missCm')}); 
    for m in s['misses']: print('   miss',str(m)[:300])
    b=[x for x in r['blocks'] if x['interior'] in('back_lane','through_alley')]; print(' split',len(b),'seeds<2',[(x['block'],x['interior'],x['how']) for x in b if x['seeds']<2])
    band=dict(r['bandOf']); t=collections.defaultdict(lambda:[0,0,0,0,0.0])
    for x in r['blocks']:
        if x['depthClass']!='deep': 
            if x['interior']=='court': t[band[x['district']]][3]+=1
            continue
        q=t[band[x['district']]]; q[0]+=1; q[1]+=x['drawn']=='court'; q[2]+=x['interior']=='court'; q[4]+=x['shares'][0]
    print(' court by band (deep n, drawn, final, drawn share, final share, expected, subst courts):',{k:(q[0],q[1],q[2],round(q[1]/q[0],3) if q[0] else None,round(q[2]/q[0],3) if q[0] else None,round(q[4]/q[0],3) if q[0] else None,q[3]) for k,q in t.items()})
