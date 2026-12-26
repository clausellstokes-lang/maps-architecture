import json,sys
for f in sys.argv[1:]:
    for l in open(f):
        r=json.loads(l); s2=[x for x in r.get('stages',[]) if x['walled']]
        print('==',r['town'],r.get('ms'),r.get('bugs'),r.get('error','')[:300],'walls',r.get('walls'),'inWall',r.get('inWall'),'asked',r.get('asked'),'least',r.get('least'),'held',r.get('held'),'outside',r.get('outside'),'off',r.get('landOff'),'arm',r.get('arm'),'metres',r.get('metres'))
        for x in s2: print('   k',x['k'],'n',x['n'],'gates',x['gates'],'roads',x['roads'],x['unserved'],x['short'],x['shared'] if 'shared' in x else None,x.get('course'))
        print('   encl',r.get('encl'),'bare',[b for b in r.get('bare',[])])
        print('  ',{k:r[k] for k in r if k[0]=='J'})
