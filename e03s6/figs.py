import json,re,collections,subprocess
D='/home/user/maps-scratch/waves/e03s6/'
o=open(D+'families.out').read().split('\n')
g=collections.OrderedDict(); k=[k for k,l in enumerate(o) if l.startswith('--- refused after')][0]
for l in o[:k]:
    x=l.split('\t')
    if len(x)==7 and x[3]=='goes on':
        r=json.loads(x[6]); h,c,b,t,m,s=x[1].split()
        assert r['offCm']<=2 and not r['courseEndsAtEdge']
        parts=re.findall(r'a part of (\d+) m² at (\([^)]*\)) left out(, where)?',x[5])
        far=[f'{a} m² at {p}' for a,p,w in parts if w] or ['by folds alone, no size named (N-s6-6)']
        q=re.sub(r'(other|dry)(\d+)',lambda z:('water ' if z[1]=='other' else 'land ')+z[2],x[4]).replace(' land',', land').replace(' water',', water')
        g.setdefault((h,c,b,s,q,r['beyondCells'],r['beyondMovedM'],'; '.join(far)),[]).append(m)
rows=['| ground, cells, river from, seed (three tributaries; the third) | mouth | left out beyond | then, m | cells of the missing course that land drains into | their bank point moved by up to, m |','|---|---|---|---|---|---|']
n=0
for (h,c,b,s,q,e,f,p),m in g.items(): n+=len(m); rows.append(f"| `{h}` `{c}` {b}° seed {s} | {', '.join(m)} | {p} | {q} | {e} | {f if e else '—'} |")
assert n==26,n
a={'C':[], 'E':[], 'B':[]}
for l in o[k+1:]:
    x=l.split('\t')
    if len(x)<4: continue
    h,c,b,t,m,s=x[1].split()
    a['C' if x[3]=='[]' else 'E' if 'dry land' in x[3] else 'B'].append((h,c,b,{'t2':'two','t3':'three'}[t],s,m))
def fmt(L):
    G=collections.OrderedDict()
    for h,c,b,t,s,m in L: G.setdefault((h,c,b,t,s),[]).append(m)
    return '; '.join(f"`{h}` `{c}` {b}° {t} seed {s} ({' and '.join(m)})" for (h,c,b,t,s),m in G.items())
assert [len(a[x]) for x in 'CEB']==[14,6,7]
cnt=subprocess.run(['python3',D+'census/count.py'],capture_output=True,text=True).stdout
print(cnt)
L=cnt.split('\n'); S=re.search(r'after (\d+) sample of the base re-run (\d+) equal to the trial\'s base (\d+)',L[0]); assert S[1]=='4000' and S[2]==S[3]
aft=[l for l in L if l.startswith('after')][0]; assert "refused 0 thrown 0 left out 0 retried 0 rows not holding 0" in aft and 'ends 7581 not held 0' in aft
assert 'moved 2' in L
c=eval(re.search(r'(\{.*\})',aft)[1])
six=re.findall(r'(relief-60 \w+ \d+) inlet held ([\d.]+) m, wanted \d+ ok True',cnt); assert len(six)==6
fig={'BEYOND':'\n'.join(rows),'END':fmt(a['E']),'COMMIT':fmt(a['C']),'BAD':fmt(a['B']),'SAMPLE':S[2],
'SIX':', '.join(f"{re.sub(r'relief-60 (.*) (.*)',r'`\1` \2',n)} {float(m):.0f} m" for n,m in six),
'COUNT':f"""| | before | after |
|---|---|---|
| S1 refused / bodies left out / hard rows broken | 0 / 0 / 0 | 0 / 0 / 0 |
| on the fast ring / the kernel's / S1's own rung (`retried`) | 3 943 / 56 / 1 | {c['fast']//1000} {c['fast']%1000:03d} / {c['kernel']} / 0 |
| course ends on the arena's edge, not held by a stretch of the river's ring on that side (within 1 cm) | 0 of 7 581 | 0 of 7 581 |
| rings with a barb left | 2 (440, 119) | 0 |
| rivers equal in S1's output and L0's digest | | 3 998 |
| relief-3000 `default` 440 | S1's own rung, 1 058 vertices, 109 529 m² | the fast ring, 964 vertices, 109 871 m² |
| relief-3000 `default` 119 | the fast ring, 1 100 vertices | one vertex less, 0.4 m² more |"""}
old=json.load(open(D+'fig.json')) if __import__('os').path.exists(D+'fig.json') else {}
old.update(fig); json.dump(old,open(D+'fig.json','w'),ensure_ascii=False,indent=1)
