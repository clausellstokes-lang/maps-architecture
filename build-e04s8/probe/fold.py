import json,glob,sys
d=sys.argv[1]
for f in sorted(glob.glob(f'/home/user/maps-scratch/waves/build-e04s8/{d}/*.json')):
    r=json.load(open(f))
    if 'landHa' not in r: print(r['name'],'NO S6',r.get('bugs'),r.get('threw'),r.get('details')); continue
    fl=[]
    if r['bugs']: fl.append(str(r['bugs']))
    if r['ribbon'] and abs(r['inside']-r['nd'])>1: fl.append('OFF')
    if not r['ribbon'] and abs(r['districts']-r['nd'])>1: fl.append('off')
    if r['twoSided']: fl.append('TWOSIDED%d'%r['twoSided'])
    if not r['areaAgrees']: fl.append('AREA')
    if r['unowned']: fl.append('UNOWNED%d'%r['unowned'])
    if (r['leastOutM2'] or 9999)<1000 and r['ribbon']: fl.append('SMALLOUT')
    if r['warnings']: fl.append(str(r['warnings']))
    if r['wardMedHa'] is not None and r['wardMedHa']>=r['insideMedHa']: fl.append('WARDS')
    if r['outAreas'] and r['outAreas'][-1]>r['band'][0]+r['band'][1]: fl.append('BIGOUT%.1f'%r['outAreas'][-1])
    b=r.get('beyondWallHa',{})
    print(r['name'],'rib' if r['ribbon'] else '-', 'w%d'%r['walls'],'in',r['inside'],'nd',r['nd'],'out',r['outside'],r['outsideHa'],'land',r['lastLandHa'],'open',(r.get('leftOpen') or {}).get('parts'),'inwall',b.get('hinterInWall'),'q305',r.get('q305',{}).get('inCorridorM'),r.get('q305',{}).get('longestM'),'ms',r['ms'],' '.join(fl))
