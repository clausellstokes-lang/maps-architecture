import json,sys
for l in open(sys.argv[1]):
    d=json.loads(l); c=d.get('clusters')
    if c: print(d['kind'],d['seed'],d.get('thrown') or '',d['log'],'wanted',c['wanted'],'ha',round(c['areaHa'],2),'of',round(c['askHa']),'crossed',c.get('crossed'),'union',c.get('union'),[(q['kind'],q['way'][4:],q['large'],round(q['fromCm']/100),round(q['atCm']/100),round(q['lengthCm']/100),q['sides'],round(q['areaCm2']/1e8,2)) for q in c['list']],c['failed'])
    elif d.get('thrown') or d['log']: print(d['kind'],d['seed'],d.get('thrown'),d['log'])
