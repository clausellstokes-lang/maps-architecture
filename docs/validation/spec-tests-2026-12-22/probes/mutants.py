import subprocess,sys,json,os,shutil,time
lane=sys.argv[1]; M=f'/home/user/maps-scratch/mut/{lane}/plat'
SRC='/home/user/maps-scratch/spec-wt/plat'
def vt(args,name):
    out=f'/home/user/maps-scratch/logs/{name}'
    p=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=json',f'--outputFile={out}.json',*args],cwd=M,capture_output=True,text=True)
    open(out+'.log','w').write(p.stdout+p.stderr)
    d=json.load(open(out+'.json'))
    fails=[(t['fullName'][:90],os.path.basename(f['name']),t['failureMessages'][0].split('\n')[0][:170]) for f in d['testResults'] for t in f['assertionResults'] if t['status']=='failed']
    print(f"{name}: exit {p.returncode}, {d['numPassedTests']} passed {d['numFailedTests']} failed"); 
    for x in fails: print('    ',x)
    sys.stdout.flush()
def mutate(f,pairs):
    s=open(f'{SRC}/{f}',encoding='utf-8').read()
    for a,b in pairs:
        assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
    open(f'{M}/{f}','w',encoding='utf-8').write(s)
def restore(f): shutil.copy(f'{SRC}/{f}',f'{M}/{f}')
D='packages/testkit/src/determinism/dilation.ts'; P='packages/kernel/src/insert/placement.ts'; R='bench/src/tiers/runner.ts'
J='    const j = subAt(Math.max(0, Math.min(len2, tE)));'
K={'interior-after':'    const j0 = subAt(Math.max(0, Math.min(len2, tE)));\n    const j = j0 > 0 && j0 < k - 1 ? j0 + 1 : j0;',
   'interior-before':'    const j0 = subAt(Math.max(0, Math.min(len2, tE)));\n    const j = j0 > 0 && j0 < k - 1 ? j0 - 1 : j0;',
   'F1g-after':J.replace('subAt(Math.max(0, Math.min(len2, tE)))','Math.min(k - 1, subAt(Math.max(0, Math.min(len2, tE))) + 1)'),
   'F1g2-before':J.replace('subAt(Math.max(0, Math.min(len2, tE)))','Math.max(0, subAt(Math.max(0, Math.min(len2, tE))) - 1)')}
if lane.startswith('k'):
    for m in sys.argv[2:]:
        mutate(P,[(J,K[m])]); vt(['packages/kernel/test/insert/step1-2/'],f'a04-{m}-folder'); restore(P)
else:
    old=subprocess.run(['git','-C',SRC,'show','HEAD:plat/packages/testkit/test/determinism/dilation.test.ts'],capture_output=True,text=True,check=True).stdout
    open(f'{M}/packages/testkit/test/determinism/dilation-old.test.ts','w').write(old)
    T='packages/testkit/test/determinism/dilation'
    base='''const BASES = new WeakMap<object, () => never>();\nfunction install('''
    muts={
     'none':[],
     'A-PERF':[('scale(realNow())','scale(0)')],
     'A-HR':[('const b0 = realBig();','const b0 = 0n;')],
     'N-NEST-DATE':[('function install(',base),('const realDateNow = RealDate.now.bind(RealDate);','const realDateNow = (BASES.get(RealDate) ?? RealDate.now.bind(RealDate)) as () => number;'),('  g.Date = DilatedDate;','  BASES.set(DilatedDate, realDateNow as never);\n  g.Date = DilatedDate;')],
     'N-NEST-HR':[('function install(',base),('const realBig = realHr.bigint.bind(realHr);','const realBig = (BASES.get(realHr) ?? realHr.bigint.bind(realHr)) as () => bigint;'),('    proc.hrtime = hr;','    BASES.set(hr, realBig as never);\n    proc.hrtime = hr;')],
     'N-NEST-PERF':[('function install(',base),('const realNow = perf.now.bind(perf);','const realNow = (BASES.get(perf.now) ?? perf.now.bind(perf)) as () => number;'),("    undo.push(() => {\n      if (own","    BASES.set(perf.now, realNow as never);\n    undo.push(() => {\n      if (own")],
     'HRPREV':[('          ns += 1_000_000_000;\n','')],
     'HRPREV-le':[('if (ns < 0)','if (ns <= 0)')],
     'FLOOR':[('Math.floor(sd(realDateNow()))','sd(realDateNow())')],
     'ROUND':[('Math.floor(sd(realDateNow()))','Math.round(sd(realDateNow()))')],
    }
    for m,e in muts.items():
        mutate(D,e); vt([T,'-t','every clock the host layer reads'],f'd08-{m}'); restore(D)
    for m,e in {'none':[],'old':[('const fb = on === true;','const fb = on;')],'cut-raw':[('if (fb && (s.kind','if (on && (s.kind')],'record-raw':[('applied: fb, changed','applied: on, changed')]}.items():
        mutate(R,e); vt(['bench/test/tiers/'],f'f02a-{m}'); restore(R)
