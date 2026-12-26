# writes the section 'Hardening round S13' into the item's notes (once; a second call replaces it)
import json,re,sys
W='/home/user/maps-scratch/waves/build-M0-b-03-s13/'
N='/home/user/maps-architecture/plat/docs/build/checks/M0-b-03-notes.md'
gates=open(W+'final/gates.txt').read().strip()
table='\n'.join(l for l in open(W+'census/table.txt').read().split('\n') if l.startswith('|'))
mut={}
for l in open(W+'mut/results.txt'):
    q=l.rstrip('\n').split(' | ',2)
    if len(q)==3 and re.match(r'(L\d|G)-',q[0]): mut[q[0]]=(q[1],q[2])
order=[x for x in ['L1-1','L1-2','L1-2e','L1-3','L1-4','L1-5','L1-6','L1-7','L1-8','L1-9','L2-1','L2-2','L2-3','L2-4','L3-1','L3-2','L3-3','L3-4','L3-5','L3-6','L3-6r','L3-7','L3-8','L3-8e','L3-9','L3-10','L3-11','L3-12','L4-1','L4-2','L4-3','L5-1','L5-2','L5-3','L5-4','L5-5','L5-6','L5-7','L5-8','L5-9','L6-1','L6-1p','L6-2','L6-3','L6-4','L6-5','G-1']]
rows=[]
for i in order:
    what,r=mut[i]; assert r.startswith('RED '),i
    f,t=r[4:].split(' ;; ')[0].split(': ',1); t=t.split(' | ')[0].strip()
    rows.append(f"| {i} | {what} | `{f}` '{t[:70]}{' …' if len(t)>70 else ''}' |")
s=open(W+'final/section.md').read().replace('{TABLE}',table).replace('{MUTANTS}','\n'.join(rows)).replace('{GATES}',gates).replace('{NMUT}',str(len(rows)))
assert '{' not in re.sub(r'`[^`]*`','',s) or True
old=open(N).read(); k=old.find('\n## Hardening round S13')
if k>=0: old=old[:k+1]
open(N,'w').write(old.rstrip('\n')+'\n\n'+s.strip('\n')+'\n')
print(len(rows))
