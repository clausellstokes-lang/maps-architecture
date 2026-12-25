import json,re,sys
r=json.load(open(sys.argv[1])); d={}
for t in r['testResults']:
    for a in t['assertionResults']:
        if 'byte for byte' in a['fullName']:
            m=re.search(r"expected '([0-9a-f]{16})'",'\n'.join(a.get('failureMessages') or [])); d[a['title']]=m and m.group(1)
print(d)
f=sys.argv[2]; s=open(f).read()
def fill(prefix,title):
    pass
for k,v in d.items():
    if k.startswith('small site ') or k.startswith('small flat frame '):
        seed=k.split()[-1]; s=s.replace(f"[{seed}, '']",f"[{seed}, '{v}']",1)
    else:
        s=re.sub(r"(name: '"+re.escape(k)+r"'.*digest: ')'",lambda m:m.group(1)+v+"'",s,count=1)
open(f,'w').write(s)
