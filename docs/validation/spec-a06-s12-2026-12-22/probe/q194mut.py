import subprocess
W='/home/user/maps-scratch/q194cnt/plat/packages/kernel/src/tx/'; O='/home/user/maps-scratch/q194/plat/packages/kernel/src/tx/'
def run():
    r=subprocess.run('corepack pnpm exec tsx --conditions=plat-source ../../q194.mts q194cnt',shell=True,cwd='/home/user/maps-scratch/q194cnt/plat',capture_output=True,text=True); return r.stdout.splitlines()
def put(f,s): open(W+f,'w').write(s)
src={f:open(O+f).read() for f in('writers.ts','chains.ts','profile.ts')}
def reset(): [put(f,s) for f,s in src.items()]
reset(); base=run(); print('CLEAN',len(base),sum('THROW' in x for x in base))
M=[('ENDS-OFF','chains.ts',' || ends.includes(v)',''),
('REMOVE-NEW-ONLY','writers.ts','routeLines(p, ref.chain, t.key, ends)','routeLines(p, ref.chain, t.key)'),
('REMOVE-OLD-ONLY','writers.ts','const newLines = linesOfRuns(p, runsOfPairs(p, restPairs), n, ends)','const newLines = linesOfRuns(p, runsOfPairs(p, restPairs), n)'),
('REMOVE-FROM-ONLY','writers.ts','  const ends = [span.from, span.to];','  const ends = [span.from];'),
('REMOVE-TO-ONLY','writers.ts','  const ends = [span.from, span.to];','  const ends = [span.to];'),
('REKEY-FROM-LINES','writers.ts','routeLines(p, chain, t.key, ends)','routeLines(p, chain, t.key)'),
('REKEY-REST','writers.ts','const newFromLines = linesOfRuns(p, runsOfPairs(p, restPairs), n, ends)','const newFromLines = linesOfRuns(p, runsOfPairs(p, restPairs), n)'),
('REKEY-TO','writers.ts','linesOfRuns(p, newToRuns, n, ends)','linesOfRuns(p, newToRuns, n)'),
('REKEY-MOVED','writers.ts','linesOfRuns(p, runsOfPairs(p, pairs), n, ends)','linesOfRuns(p, runsOfPairs(p, pairs), n)'),
('REKEY-ONE-END','writers.ts','? [] : [span.from, span.to];\n    const from','? [] : [span.from];\n    const from')]
for n,f,a,b in M:
    s=src[f]; assert s.count(a)==1,(n,s.count(a)); put(f,s.replace(a,b)); r=run(); put(f,s)
    d=[(x,y) for x,y in zip(base,r) if x!=y]; print(n,'RED' if d else 'GREEN',len(d),(d[0][1][:150] if d else ''))
