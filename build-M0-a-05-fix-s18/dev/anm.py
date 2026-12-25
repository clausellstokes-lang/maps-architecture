import sys,json,collections
c=collections.Counter(); ex={}
for l in open(sys.argv[1]):
    r=json.loads(l)
    if 'm' in r: c[r['m']]+=1; ex.setdefault(r['m'],[]).append(r)
    else: print(r)
print(c)
for m,v in ex.items():
    for r in v[:int(sys.argv[2])]: print(m,r['key'],r['i'],'\n   B',(r['base'] or '')[:230],'\n   M',(r['got'] or '')[:230], r['ev'])
