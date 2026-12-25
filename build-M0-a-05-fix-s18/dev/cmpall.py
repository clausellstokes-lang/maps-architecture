import json,glob,sys
a={json.loads(l)['key']:json.loads(l) for l in open('/home/user/maps-scratch/waves/build-M0-a-05-fix-s18/dev/all.jsonl')}
n=d=0
for f in glob.glob('/home/user/maps-scratch/waves/build-M0-a-05-fix-s18/dev/%s.?.jsonl'%sys.argv[1]):
    for l in open(f):
        r=json.loads(l); b=a[r['key']]; n+=1
        if any(r.get(k)!=b.get(k) for k in('code','placed','warnings','work','detail')): d+=1; print(r['key'],b['code'],r['code'],b['work'],r['work'])
print(n,'compared',d,'differ')
