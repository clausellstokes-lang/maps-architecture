import subprocess,shutil,filecmp,os
O='/home/user/maps-scratch/waves/check-M0-a-08/s8';T='/home/user/maps-architecture/plat';R=O+'/mutmirror'
P='packages/testkit/';PR=P+'src/invariants/primitives.ts';CO=P+'src/invariants/constructive.ts';RF=P+'src/invariants/runFuzz.ts';RJ=P+'src/invariants/regionJudge.ts';BS=P+'test/kernel/arr-bands/support.ts'
run=[P+'test/runner/'+x+'.test.ts' for x in('judges','primitives','planted')]
bands=[P+'test/kernel/arr-bands/'+x+'.test.ts' for x in('harness','attracted-input','agreement-tilerings')]
con=[P+'test/runner/constructive.test.ts']
cap="  for (const e of ORACLE_ENGINES) expect(h.notes[`neck ${e}`] ?? 0).toBeLessThanOrEqual(neckCap(runs));\n"
note="    if (count === 'neck') notes.push(`neck ${e}`);\n"
M=[
('control',None,None,None,run+bands+con),
('F14',PR,note,"",run),
('G03',PR,"      notes.push(...j.notes);\n","",run),
('G01',BS,"(h.notes[`neck ${v.engine}`] ?? 0) + 1;","(h.notes[`neck ${v.engine}`] ?? 0) + 0;",bands),
('G02',BS,cap,"",bands),
('F19',CO,"    if (count === 'neck') return `${e}: ${String(v.faces.ours)} faces against ${String(v.faces.oracle)}`;\n","",con),
('H01-bands-cap-plus-one',BS,"toBeLessThanOrEqual(neckCap(runs))","toBeLessThanOrEqual(neckCap(runs) + 1)",bands),
('H02-bands-cap-at-RUNS',BS,"toBeLessThanOrEqual(neckCap(runs))","toBeLessThanOrEqual(neckCap(RUNS))",bands),
('H03-bands-cap-strict',BS,"toBeLessThanOrEqual(neckCap(runs))","toBeLessThan(neckCap(runs))",bands),
('H04-neckCap-floor',RJ,"Math.ceil(0.001 * runs)","Math.floor(0.001 * runs)",run+bands),
('H05-runner-neck-is-a-problem',PR,note,note.replace('notes.push','problems.push'),run),
('H06-buffer-and-booleans-notes-dropped',PR,"notes: j.notes, split","notes: [], split",run),
('H07-runFuzz-counts-a-note-once-a-run',RF,"    for (const x of out.notes ?? []) bump(notes, x);","    for (const x of out.notes ?? []) if (!notes.has(x)) bump(notes, x);",run),
('H08-bands-neck-fails-the-case',BS,"    return v;\n  };\n  record(h, op, source, regionProblems","    return count === 'neck' ? { ...v, pass: false, failures: ['faces'] } : v;\n  };\n  record(h, op, source, regionProblems",bands),
]
env=dict(os.environ,PLAT_FUZZ_RUNS='300',PLAT_FUZZ_SEED='20261225')
for i,f,a,b,k in M:
  if f:
    s=open(f'{T}/{f}').read();n=s.count(a)
    if n<1 or(n!=1 and not i.startswith('H06')): print(i,'ANCHOR',n,flush=True);continue
    open(f'{R}/{f}','w').write(s.replace(a,b))
  w=subprocess.check_output(['python3','/home/user/maps-architecture/tools/test_budget.py'],text=True).strip()
  r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers='+w]+k,cwd=R,env=env,stdout=open(f'{O}/runs/{i}.log','w'),stderr=subprocess.STDOUT)
  open(f'{O}/runs/{i}.rc','w').write(str(r.returncode))
  if f: shutil.copyfile(f'{T}/{f}',f'{R}/{f}'); assert filecmp.cmp(f'{T}/{f}',f'{R}/{f}',False)
  L=open(f'{O}/runs/{i}.log').read().splitlines()
  print(i,r.returncode,[x.strip() for x in L if 'Tests ' in x],[x.strip()[:260] for x in L if 'FAIL' in x or 'AssertionError' in x][:6],flush=True)
