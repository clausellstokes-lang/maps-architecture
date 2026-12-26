import json,os,subprocess,sys,re
D='/home/user/maps-scratch/waves/check-M0-s-02-s2'; M=D+'/m1/plat/packages/tables/'; T='/home/user/maps-architecture/plat/packages/tables/'
G,I,C,H='data/granularity.json','data/interior.json','data/cut.json','test/data/handover.ts'
P='"provenance": "M-1 2026-10-04"'
def dep(v): return f'"depthM": {{"value": {v}, "unit": "m", {P}'
def sh(c,v,p='M-1 2026-10-04'): return f'"shares.{c}": {{"value": {v}, "unit": "share", "provenance": "{p}"'
OWN="own !== undefined"
def band(r,b): return f'{r}: {{ laneFallsToAlley: laneFallsToAlley({b}) }}'
def flagrow(r,old,new):  # turn the flag of one band row in the data
    def f(s):
        i=s.index(f'"{r}": {{'); j=s.index('"laneFallsToAlley": ',i); k=s.index('\n',j)
        l=s[j:k]; assert old in l; return s[:j]+l.replace(old,new)+s[k:]
    return f
def lost(r):
    def f(s):
        i=s.index(f'"{r}": {{'); j=s.index(',\n      "laneFallsToAlley"',i); k=s.index('\n',j+3); return s[:j]+s[k:]
    return f
X={
'L1-a 49, 67.5':[(G,'[30.5, 48.5]','[30.5, 49]'),(G,'[36.5, 66.5]','[36.5, 67.5]')],
'L1-b poor lower end of version 1':[(G,'[14.5, 28]','[12, 28]')],
'L1-c modest upper end of version 1':[(G,'[22, 42]','[22, 30]')],
'L1-d rich lower end of version 1':[(G,'[36.5, 66.5]','[30, 66.5]')],
'L1-e version 1':[(G,'"version": 2','"version": 1')],
'L1-f provenance of version 1 (modest)':[(G,dep('[22, 42]'),dep('[22, 42]').replace('M-1 2026-10-04','architecture 2026-09-25'))],
'L1-g another date':[(G,dep('[22, 42]'),dep('[22, 42]').replace('10-04','10-05'))],
'L1-h unit cm':[(G,dep('[14.5, 28]'),dep('[14.5, 28]').replace('"m"','"cm"'))],
'L1-i 56, 84 of the sweep':[(G,'[30.5, 48.5]','[30.5, 56]'),(G,'[36.5, 66.5]','[36.5, 84]')],
'L2-a poor court +0.01, lane -0.01':[(I,sh('court',.355),sh('court',.365)),(I,sh('backLane',.248),sh('backLane',.238))],
'L2-b rich sums to 1.001':[(I,sh('rearPlots',.143),sh('rearPlots',.144))],
'L2-c prosperous alley and rear moved':[(I,sh('throughAlley',.049),sh('throughAlley',.059)),(I,sh('backLane',.146),sh('backLane',.136))],
'L2-d rich alley signed M-1':[(I,sh('throughAlley',0,'own'),sh('throughAlley',0))],
'L2-e modest court left own':[(I,sh('court',.457),sh('court',.457,'own'))],
'L2-f version 1':[(I,'"version": 2','"version": 1')],
'L3-a the list ignored':[(H,'const own = OWN_CELLS[t.id]?.[rk]?.[ck];','const own = undefined as Cell | undefined;')],
'L3-b any cell of the row':[(H,'const own = OWN_CELLS[t.id]?.[rk]?.[ck];','const own = OWN_CELLS[t.id]?.[rk] === undefined ? undefined : (OWN_CELLS[t.id][rk][ck] ?? now);')],
'L3-c rich turned in the data':[(I,flagrow('rich','false, "unit"','true, "unit"'))],
'L3-d comfortable turned in the list':[(H,band('comfortable','true'),band('comfortable','false'))],
'L3-e comfortable turned in both':[(H,band('comfortable','true'),band('comfortable','false')),(I,flagrow('comfortable','true, "unit"','false, "unit"'))],
'L3-f the loss not asked':[(H,"if (t.version > base.version) {","if (t.version > base.version + 99) {")],
'L3-g content not compared':[(H,"if (content(now) !== content(own))","if (false as boolean)")],
'L3-h only the value compared':[(H,"content(now) !== content(own)","now.value !== own.value")],
'L3-i squalid lost from the data':[(I,lost('squalid'))],
'L3-j poor lost from data and list':[(I,lost('poor')),(H,'    '+band('poor','true')+',\n','')],
'L3-k calibratable in data and list':[(H,"provenance: 'own', calibratable: false }","provenance: 'own', calibratable: true }")]+[(I,flagrow(r,'"calibratable": false','"calibratable": true')) for r in ('squalid','poor','modest','comfortable','prosperous','rich')],
'L3-l simBase without the own cells':[(H,"raw.rows[rk][ck] = { ...c };","void [rk, ck, c, raw];")],
'L3-m loss asked at version 1 too':[(H,"if (t.version > base.version) {","if (t.version >= base.version) {")],
'L3-n a foreign added cell passes':[(H,"else if (!handedOver(t.id, rk, ck)) out.push(`${at(rk, ck)}: added outside","else if (false as boolean) out.push(`${at(rk, ck)}: added outside")],
'L4-a flag false':[(C,'"provenance": "M-1 2026-12-23", "calibratable": true','"provenance": "M-1 2026-12-23", "calibratable": false')],
'L4-b 1.7':[(C,'"value": 1.75','"value": 1.7')],
'L4-c unit m':[(C,'"value": 1.75, "unit": "ratio"','"value": 1.75, "unit": "m"')],
'L4-d the cell missing':[(C,',\n      "frontageFactor": {"value": 1.75, "unit": "ratio", "provenance": "M-1 2026-12-23", "calibratable": true}','')],
'L5-a 0.7 with the new provenance':[(C,'"value": 1.6, "unit": "m"','"value": 0.7, "unit": "m"')],
'L5-b provenance own':[(C,'"provenance": "M-1 2026-12-25"','"provenance": "own"')],
'L5-c preset 9':[(C,'"MFCG": {"value": 8,','"MFCG": {"value": 9,')],
'L5-d version 1':[(C,'"version": 2','"version": 1')],
}
only=sys.argv[1:]
def reset():
    for f in (G,I,C,H,'test/data/tables.test.ts'): open(M+f,'w').write(open(T+f).read())
def run(tag):
    o=f'{D}/mut/{tag}.json'
    subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=json',f'--outputFile={o}','packages/tables/test'],cwd=D+'/m1/plat',stdout=open(f'{D}/mut/{tag}.log','w'),stderr=subprocess.STDOUT)
    j=json.load(open(o)); r=[a['fullName'] for f in j['testResults'] for a in f['assertionResults'] if a['status']=='failed']
    e=[f['name'].split('/')[-1] for f in j['testResults'] if f['status']=='failed' and not any(a['status']=='failed' for a in f['assertionResults'])]
    return j['numPassedTests'],r,e
reset(); print('control',run('control'),flush=True)
for k,es in X.items():
    if only and not any(k.startswith(o) for o in only): continue
    reset()
    for f,a,*b in es:
        s=open(M+f).read()
        if callable(a): n=a(s)
        else: assert s.count(a)==1,(k,a,s.count(a)); n=s.replace(a,b[0])
        assert n!=s; open(M+f,'w').write(n)
    n,r,e=run(k.split()[0])
    print(('RED  ' if r or e else 'GREEN'),k,'|',len(r),'|',' ## '.join(x[:110] for x in r[:6]),e or '',flush=True)
reset(); open(D+'/mut/done','w').close()
