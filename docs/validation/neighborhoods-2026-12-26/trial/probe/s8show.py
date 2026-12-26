import json,glob
for f in sorted(glob.glob('/home/user/maps-scratch/waves/trial-e04s9/s8*/*.json')):
    if 'dump' in f: continue
    r=json.load(open(f))
    if 's8' not in r: print(f,r.get('bugs'),r.get('threw')); continue
    s=r['s8']; print(f.split('/')[-2:],r['name'],'at',r.get('at'),'q305',r['q305'],'how',s['how'],'refused',s['refused'],'bugs',r['bugs']); 
    for u in s['unres']: print('   UNRES',u)
    for w in s['why']: print('   why',w)
    print('   big',s['big'][:3])
