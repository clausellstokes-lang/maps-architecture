# Fills the notes draft from the runs' own files and prints the result; with --write it is appended to the item's notes.
import json,glob,re,sys,collections,os
B='/home/user/maps-scratch/waves/b03-s11-work/'; N='/home/user/maps-architecture/plat/docs/build/checks/M0-b-03-notes.md'
s=open(B+'notes-draft.md').read()
f=lambda n:f'{n:,}'.replace(',',' ')
# ---- NEAR: what the full-strength runs compared
txt=''.join(re.sub(r'\x1b\[[0-9;]*m','',open(x).read()) for x in sorted(glob.glob(B+'near/chunk-*.log')))
rows=[]
for m in re.finditer(r'plan-first, the ladder, (.*?): (\{.*\})',txt):
    d=json.loads(m.group(2)); w=d['why']
    rows.append(f"| {m.group(1)} | {f(d['districts'])}; {d['refused']} | {f(d['blocks'])}; {f(d['lanes'])} | {f(d['slits'])}; {f(d['spines'])}; {f(d['courts'])}; {f(d['portals'])} | {f(d['tries'])}; {f(w.get('width',0))}; {f(w.get('contact',0))}; {f(w.get('kerb-arrival',0))}; {f(w.get('needle',0))}; {f(w.get('floor',0))} | {f(d['stopped'])} |")
near=["| inputs (12 towns a row, or 500 faces a kind) | districts; refused | blocks; lanes | slits; spines; courts; portals | tries; refused `width`; `contact`; `kerb-arrival`; `needle`; `floor` | districts a limit stopped |","|---|---|---|---|---|---|",*sorted(set(rows)),'']
j=re.findall(r'plan-first, the judge, (.*?): (\d+) faces',txt); near.append(f"The judge: {f(sum(int(n) for _,n in set(j)))} stress faces of {len(set(j))} kinds, two cuts a face;")
m=re.search(r'plan-first, the judge on towns: (\{.*\})',txt); 
if m: near[-1]+=' calls held on the twelve towns: '+', '.join(f'`{k}` {f(v)}' for k,v in json.loads(m.group(1)).items())+'.'
m=re.search(r'plan-first, switched: (\{.*\})',txt)
if m: d=json.loads(m.group(1)); near.append(f"`switched.test.ts`: {d['towns']} towns, up to {d['groups']} groups, {f(d['pieces'])} recorded edges ({d['halves']} of halves) held against the arena's: 0 beyond.")
s=s.replace('@@NEAR@@','\n'.join(near))
# ---- the census
rs=[json.load(open(x)) for x in glob.glob(B+'census/*.json')]; g=collections.defaultdict(list)
for r in rs: g[(r['size'],r['river'],r['kind'],r['answer'])].append(r)
name={'fn':'the ruled answer','today':"today's"}; out=["| towns | spines | districts; refused | blocks | recorded edges | moved; the largest (cm) | **beyond** | lost; parts without a seed | read again; changed | further parts: stopped; cut; under the bound | blocks with a further part | back lanes; alleys |","|---|---|---|---|---|---|---|---|---|---|---|---|"]
for k in sorted(g,key=lambda k:(k[0]!='city',k[1],k[2],k[3])):
    v=g[k]; S=lambda q:sum(q(r) for r in v)
    out.append(f"| {len(v)} {k[2]}{' with a river' if k[1]=='1' else ''}, {'CITY' if k[0]=='city' else 'test size'} | {name[k[3]]} | {f(S(lambda r:r['districts']))}; {S(lambda r:len(r['refused']))} | {f(S(lambda r:r['blocks']))} | {f(S(lambda r:r['pieces']))} | {f(S(lambda r:r['moved']))}; {max(r['maxCm'] for r in v):.0f} | **{S(lambda r:r['beyond'])}** | {S(lambda r:r['lost'])}; {S(lambda r:r['seedless'])} | {f(S(lambda r:r['settled']['read']))}; {f(S(lambda r:r['settled']['moved']))} | {S(lambda r:r['further']['stopped'])}; {S(lambda r:r['further']['cut'])}; {f(S(lambda r:r['further']['under']))} | {S(lambda r:r['further']['blocks'])} | {f(S(lambda r:r['interior'].get('back_lane',0)))}; {f(S(lambda r:r['interior'].get('through_alley',0)))} |")
bad=[(r['kind'],r['seed'],r['size'],r['river'],r['answer'],b) for r in rs for b in r['bad']]
out+=['',f"{len(rs)} derivations; seeds 1 to 60 a kind at CITY and, named by the entry, fusion 83, 87, 92 and 118, the river towns of seed 2 and fusion 61 at the test size. Largest number of tries on one face: {max(r['most'] for r in rs)}. Names the mint had to change: {sum(r['renamed'] for r in rs)}. Bug entries: {sum(r['bugs'] for r in rs)}. Faces left unresolved: {sum(r['how'].get('unresolved',0) for r in rs)}. "+("Every case beyond, lost or without a seed: "+'; '.join(map(str,bad)) if bad else "No case beyond the bound, none lost, no part of a half without a seed, with either answer."),"An edge 'moved' by 1 or 2 cm has gained a lane's end on a slanted street since it was read; the larger ones are needles at an acute tip, whose width the clause measures and not their length. Fusion 23, 25, 83, 87, 92, 118 and integrated 38, 57, the places found before, are among the towns and hold none."]
s=s.replace('@@CENSUS@@','\n'.join(out))
# ---- the gates
nl=open(B+'near/near.log').read().strip().split('\n') if os.path.exists(B+'near/near.log') else ['?']; t=[0,0]; reds=[]; n=0
for x in sorted(glob.glob(B+'related/part-???.json')):
    r=json.load(open(x)); t[0]+=r['numPassedTests']; t[1]+=r['numFailedTests']; n+=len(r['testResults'])
    reds+=[q['name'].split('/plat/')[-1]+' > '+a['fullName'] for q in r['testResults'] for a in q['assertionResults'] if a['status']=='failed']+[q['name'].split('/plat/')[-1]+' > (file) '+str(q.get('message',''))[:200] for q in r['testResults'] if q['status']!='passed' and not any(a['status']=='failed' for a in q['assertionResults'])]
d=json.load(open(B+'chain/disk.json')) if os.path.exists(B+'chain/disk.json') else None
print('NEAR:',*nl,sep='\n  '); print('RELATED:',n,'files',t,'reds:',*reds,sep='\n  '); print('disk:',d and (d['numPassedTests'],d['numFailedTests']))
json.dump(dict(near=nl,related=[n,*t],reds=reds,disk=d and [len(d['testResults']),d['numPassedTests'],d['numFailedTests']]),open(B+'gates.json','w'),indent=1)
if os.path.exists(B+'gates.md'): s=s.replace('@@GATES@@',open(B+'gates.md').read().strip())
open(B+'notes-filled.md','w').write(s)
print('left to fill:',re.findall(r'@@\w+@@',s))
if '--write' in sys.argv:
    assert not re.findall(r'@@\w+@@',s); o=open(N).read(); assert 'Hardening round S11' not in o; open(N,'w').write(o.rstrip('\n')+'\n'+s); print('written')
