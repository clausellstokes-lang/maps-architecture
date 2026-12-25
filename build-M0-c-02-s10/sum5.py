import json,glob,sys
n=0
for f in sorted(glob.glob(sys.argv[1]+'/*.json')):
    r=json.load(open(f)); n+=1
    c=r.get('course') or {}
    rr=[x for w in (r.get('walls') or []) if w for x in w]
    if r['refused'] or r['bugs'] or rr or not c.get('laid') or '-v' in sys.argv: print(f.split('/')[-1][:-5],r['refused'],'' if r['refused'] else r['bugs'],'rungs',rr,'' if c.get('laid') else c.get('why'))
print(n)
