import json,sys
for p in sys.argv[1:]:
  for line in open(p):
    try: d=json.loads(line)
    except Exception: continue
    print({k:v for k,v in d.items() if k!='stages'})
    for s in d.get('stages',[]):
        print('  ',{k:v for k,v in s.items() if k not in('roads','edge','wall')})
        if s['k']>1:
            for r in s['roads']: print('      ',{k:v for k,v in r.items() if k!='pts'})
