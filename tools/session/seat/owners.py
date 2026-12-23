"""owners.py <path> ... : the landed records of the live tree that own each path (exact file or folder prefix)"""
import json,glob,sys
R='/home/user/maps-architecture/'
rec=[]
for f in sorted(glob.glob(R+'plat/docs/build/landed/*.json')):
    d=json.load(open(f,encoding='utf-8')); rec.append((d.get('item'),d.get('owns',[]),d.get('lane')))
out={}
for p in sys.argv[1:]:
    hit=[(i,l) for i,o,l in rec if any(p==x or (x.endswith('/') and p.startswith(x)) for x in o)]
    print(p,'|',', '.join(f'{i}' for i,l in hit) or 'NO OWNER')
    for i,l in hit: out.setdefault(i,[]).append(p)
print('ITEMS',json.dumps({k:len(v) for k,v in out.items()}))
