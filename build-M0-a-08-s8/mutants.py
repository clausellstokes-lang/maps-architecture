import subprocess,filecmp,shutil,re,os
T='/home/user/maps-architecture/plat/'; M='/home/user/maps-scratch/waves/selfcheck-build-M0-a-08-fix-s8/plat/'; O='/home/user/maps-scratch/waves/build-M0-a-08-s8/mut/'
os.makedirs(O,exist_ok=True)
P='packages/testkit/src/invariants/primitives.ts'; S='packages/testkit/test/kernel/arr-bands/support.ts'; C='packages/testkit/src/invariants/constructive.ts'; J='packages/testkit/src/invariants/regionJudge.ts'; PT='packages/testkit/test/runner/primitives.test.ts'
R=[PT,'packages/testkit/test/runner/judges.test.ts','packages/testkit/test/runner/planted.test.ts']
B=['packages/testkit/test/kernel/arr-bands/'+x for x in('harness.test.ts','attracted-input.test.ts','agreement-tilerings.test.ts')]
K=['packages/testkit/test/runner/constructive.test.ts']
CAP="  for (const e of ORACLE_ENGINES) expect(h.notes[`neck ${e}`] ?? 0).toBeLessThanOrEqual(neckCap(runs));\n"
muts=[
('F14',P,"    if (count === 'neck') notes.push(`neck ${e}`);\n","",R),
('G03',P,"      notes.push(...j.notes);\n","",R),
('G01',S,"(h.notes[`neck ${v.engine}`] ?? 0) + 1","(h.notes[`neck ${v.engine}`] ?? 0) + 0",B),
('G02',S,CAP,"",B),
('F19',C,"    if (count === 'neck') return `${e}: ${String(v.faces.ours)} faces against ${String(v.faces.oracle)}`;\n","",K),
('N1-runner-one-engine',P,"notes.push(`neck ${e}`)","notes.push('neck clipper2')",R),
('N2-tiles-once-a-ring',P,"notes: [...new Set(notes)]","notes",R),
('N3-bands-cap-doubled',S,CAP,CAP.replace('neckCap(runs)','2 * neckCap(runs)'),B),
('N4-bands-one-engine-held',S,CAP,CAP.replace('ORACLE_ENGINES',"['clipper2']"),B),
('N5-bands-one-engine-counted',S,"h.notes[`neck ${v.engine}`] = (h.notes[`neck ${v.engine}`] ?? 0) + 1","h.notes['neck clipper2'] = (h.notes['neck clipper2'] ?? 0) + 1",B),
('N6-runner-test-holds-nothing',PT,".toBeLessThanOrEqual(fuzzNeckCap(r.runs));",".toBeGreaterThanOrEqual(0);",[PT]),
('N7-runner-test-one-engine-held',PT,"for (const engine of ['clipper2', 'polygon-clipping'])","for (const engine of ['clipper2'])",[PT]),
('N8-bands-unprinted',S,"      console.info(`arr-bands/${op} ${source}: a neck","      void (`arr-bands/${op} ${source}: a neck",B),
]
for f in R+B+K: shutil.copy2(T+f,M+f)
def run(files,log):
  env=dict(os.environ,PLAT_FUZZ_RUNS='300',PLAT_FUZZ_SEED='20261225')
  r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--bail=1',*files],cwd=M,env=env,capture_output=True,text=True)
  t=re.sub(r'\x1b\[[0-9;]*m','',r.stdout+r.stderr); open(log,'w').write(t); return r.returncode,t
for name,f,a,b,files in muts:
  if os.path.exists(O+name+'.rc'): continue
  src=open(T+f).read(); assert src.count(a)==1,(name,src.count(a))
  open(M+f,'w').write(src.replace(a,b))
  rc,t=run(files,O+name+'.log')
  shutil.copy2(T+f,M+f); assert filecmp.cmp(T+f,M+f,False)
  open(O+name+'.rc','w').write(str(rc))
  m=re.findall(r'FAIL +(.*)',t); e=re.findall(r'(?:Assertion)?Error: .*',t)
  print(name,rc,(m or ['-'])[0][:260],'|',(e or ['-'])[0][:200],flush=True)
rc,t=run(sorted(set(R+B+K)),O+'control.log'); print('control',rc,re.findall(r'Tests .*',t),flush=True)
open(O+'done','w').write('')
