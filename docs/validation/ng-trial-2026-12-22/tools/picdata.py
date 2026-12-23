#!/usr/bin/env python3
"""picdata.py <town.json> <out.json> : the picture's data. Metres; blocks = {ring, interior, band}, ways = {line, lane}, wall = rings."""
import json,sys
j=json.load(open(sys.argv[1])); d=j['doc']; ids=set(j['laneIds']); P=lambda r:[[round(p['x']/100,2),round(p['y']/100,2)] for p in r]
o={'town':j['town'],'unit':'m','blocks':[{'ring':P(b['ring']),'interior':b.get('interior'),'band':b.get('band')} for b in d['blocks'] if len(b['ring'])>2],
 'ways':[{'line':P(w['line']),'lane':w['id'].split('#')[0] in ids} for w in d['ways']]}
json.dump(o,open(sys.argv[2],'w'),separators=(',',':')); print(sys.argv[2],len(o['blocks']),'blocks',len(o['ways']),'ways')
