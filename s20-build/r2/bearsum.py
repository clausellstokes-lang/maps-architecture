import json
B='/home/user/maps-scratch/waves/s20-build/'
rows={}
for l in open(B+'r2/bear.jsonl'):
  r=json.loads(l); rows[r['name']]=r
diff=[];n=0;fk=0;wide={}
for k,r in rows.items():
  c=json.load(open(B+'census-final/'+k.replace(':','-')+'.json'))
  if c.get('lastDigest')!=r['lastDigest']: diff.append((k,c.get('lastDigest'),r['lastDigest']))
  for w,f,d in r['roads']:
    n+=1
    if f:
      fk+=1
      if d>25: wide.setdefault(k,[]).append((w,d))
print(len(rows),'towns; last stage differs from census-final:',diff,'; roads',n,'forked',fk)
print(sum(len(v) for v in wide.values()),'over 25 in',len(wide)); print(wide)
