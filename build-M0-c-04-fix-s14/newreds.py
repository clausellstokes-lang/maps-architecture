import re,sys
base=set()
for l in open('/home/user/maps-architecture/docs/validation/walls-at-rivers-2026-12-25/reds-after-s18.txt'):
    if l.startswith('#') or l.count('|')<3: continue
    m,f,t=[x.strip() for x in l.split('|')[:3]]; base.add((f,re.sub(r'\s+',' ',t)))
seen=set(); n=0
for l in open(sys.argv[1]):
    m=re.match(r'\s+red: packages/(\S+) > (.*)',l)
    if not m:
        if 'near rc' in l: print(l.strip())
        continue
    f,t=m[1],re.sub(r'\s+',' ',m[2]).strip()
    if (f,t) in seen: continue
    seen.add((f,t))
    if (f,t) in base: n+=1
    else: print('NEW',f,'|',t[:260])
print('of the base',n,'gone from it (in files run)',len([1 for x in base if x not in seen]))
for x in sorted(base-seen): print('  gone',x[0],'|',x[1][:140])
