import json,sys
for l in open(sys.argv[1]):
    r=json.loads(l)
    if len(sys.argv)>2 and not any(k in r['key'] for k in sys.argv[2].split(',')): continue
    print('##',r['key'],r['code'],r['work'])
    for g in r.get('g',[])[:int(sys.argv[3]) if len(sys.argv)>3 else 14]: print('   ',str(g)[:330])
