import re,sys
base=set()
for l in open('/home/user/maps-architecture/docs/validation/ribbon-switch-2026-12-25/reds-j2-final.txt'):
    if l.startswith('#') or '|' not in l: continue
    f,t=[x.strip() for x in l.split('|')[:2]]; base.add((f,re.sub(r'\s+',' ',t)))
n=0;seen=set()
for l in open(sys.argv[1]):
    m=re.match(r'\s+red: packages/(\S+) > (.*)',l) or re.match(r'\s*FAIL\s+\|layout\| (\S+) > (.*)',l)
    if not m:
        if 'near rc' in l or re.match(r'\s+Tests ',l): print(l.strip())
        continue
    f=m[1] if m[1].startswith('layout') else 'layout/'+m[1]; t=re.sub(r'\s+',' ',m[2].replace(' > ',' ').strip())
    if (f,t) in seen: continue
    seen.add((f,t))
    if (f,t) in base: n+=1
    else: print('NEW',f,'|',t[:300])
print('base reds seen',n)
