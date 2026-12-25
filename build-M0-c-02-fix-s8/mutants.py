# mutants.py [names...]: each mutant in the lane's one mirror; result mut/<name>.rc (vitest's exit code: 1 = killed), mut/<name>.log
import subprocess,os,sys,shutil,filecmp
S='/home/user/maps-scratch/waves/build-M0-c-02-fix-s8'; M='/home/user/maps-scratch/waves/selfcheck-build-M0-c-02-fix-s8/plat'; T='/home/user/maps-architecture/plat'
E='packages/layout/src/enceinte/'; Q='packages/layout/test/enceinte/'; G='packages/layout/test/growth/s5ab/'
W,TR,ST,CO=E+'water.ts',E+'trace.ts',E+'strips.ts',E+'commit.ts'; BO='packages/layout/src/growth/boundary.ts'; BA='packages/layout/src/pipeline/base.ts'
cr,co=[Q+'crossing.test.ts'],[Q+'corner.test.ts']; wy,fw=[Q+'ways.test.ts'],[Q+'fwall.test.ts']; on=[Q+'oneroad.test.ts']; st=[Q+'strips.test.ts','-t','steep']; lg=[G+'later-gates.test.ts']; bs=[Q+'bandslack.test.ts']; tt=[G+'second-try.test.ts']; lo=['packages/layout/test/pipeline/base/loose.test.ts']; ss=[Q+'siteseeds.test.ts']; cd=[Q+'corridor.test.ts']
X=[
('1a-exit-side-only',W,"!(e >= 0 && wet.over(placed[(e + m - 1) % m], c.entry)) && ","",cr),
('1b-entry-side-only',W," && !(x >= 0 && wet.over(c.exit, placed[(x + 1) % m]))","",cr),
('1c-no-contact-condition',W,"    if (free !== undefined && !free(a, b)) continue;\n","",cr),
('1d-spur-kept',W,"if (wet !== null && along.has(cutOf[i])) runStraight(","if (wet !== null && along.has(-1)) runStraight(",cr),
('1e-trim-gate-guard',W,"if (drop.some((i) => pins.has(keyOf(out[i]))) || wet.over(land","if (wet.over(land",cr),
('1f-trim-band-test',W," || !sideHolds(land, out[bank], band.ring, bandLimit(band.bandCm))) return;",") return;",cr),
('1g-failed-route-clear',W,"settled[i] = { ...crossings[i], clear: false };","settled[i] = { ...crossings[i], clear: along.has(cutOf[i]) };",cr),
('2a-entry-walk-only',W,"        cutBack(out, walk","        if (walk.step === -1) cutBack(out, walk",cr),
('2b-exit-walk-only',W,"        cutBack(out, walk","        if (walk.step === 1) cutBack(out, walk",cr),
('2c-nearest-point',W,"for (let q = last; q >= 0; q -= 1) {","for (let q = 0; q <= last; q += 1) {",cr),
('2d-line1-routes-only',W,"        cutBack(out, walk","        if (along.has(cutOf[i])) cutBack(out, walk",cr),
('2e-keep-left',W,"  for (const i of drop) if (!still.has(keyOf(out[i]))) keep.delete(keyOf(out[i]));\n","  void still;\n",cr),
('2f-cut-gate-guard',W,"if (!drop.some((i) => pins.has(keyOf(out[i])))) dropAt(","if (pins.size >= 0) dropAt(",cr),
('3b-no-step',TR,"else changed = step(b, q, a, p) || step(a, p, b, q);","else changed = step(b, q, a, p) && false;",co),
('3c-step-dry-test',TR," <= clear2 || wet.over(to, w) || wet.over(w, pt(pin))) continue;"," <= clear2) continue;",co),
('3d-clearance-26',TR,"const clear2 = (TOUCH_CM + 1) * (TOUCH_CM + 1);","const clear2 = TOUCH_CM * TOUCH_CM;",co),
('3e-pin-not-moved',TR,"if (pins.delete(key(b.ring[i]))) pins.add(key(q));","if (pins.delete(key(b.ring[i]))) void q;",co),
('4-X131b',ST,"          extras.push(x);\n","",wy),
('4-X132c',ST,"let top = Math.max(valueAt(t0, true), valueAt(t1, false));","let top = valueAt(t0, true);",wy),
('4-X132d',ST,"halfWidthCm: Math.max(...values) * 0.5 }];","halfWidthCm: Math.min(...values) * 0.5 }];",wy),
('4-XF1',TR,"[{ p: untangle(b.ring, b.pulled, wet), smooth: true }, { p: unpulled","[{ p: unpulled",fw),
('4-XN1',TR,"      if (!fixed.has(key(ring[last])) && !wet.over(before, ring[i])) {","      if (fixed.has('') && !wet.over(before, ring[i])) {",fw),
('4-XD1',ST,"if (r.code === 'E_DEGENERATE' && r.detail === 'empty') continue;","if (r.code !== 'E_WORK_LIMIT') continue;",wy),
('5-own-reader',Q+'s3seeds.test.ts',"const FULL = siteSeeds() === 'full';","const FULL = siteSeeds() === 'full' || process.env.PLAT_FUZZ_RUNS === undefined;",ss),
('5-bracket-reader',Q+'q173sites.test.ts',"const FULL = siteSeeds() === 'full';","const FULL = siteSeeds() === 'full' || process.env['PLAT_FUZZ_RUNS'] === undefined;",ss),
('5-any-value-full',Q+'support.ts',"if (v === 'full') return 'full';","if (v !== '') return 'full';",ss),
('6-slack-26',TR,"Math.ceil(Math.sqrt(8 * TOUCH_CM * TOUCH_CM));","TOUCH_CM;",bs),
('6-proof-small-band',TR,"ring0, proofBand) > proofBand)","ring0, band) > band)",bs),
('6-commit-any-refusal',CO,"bandMoved(first) ?","!first.ok ?",bs),
('6-commit-second-refusal',CO,"const traced = second.ok ? second : first;","const traced = second;",bs),
('6-first-seam',BO,"    const seam = arm();\n    const second","    const seam = host;\n    const second",tt),
('6-stage-any-refusal',BO,"  if (bandMoved(traced)) {","  if (!traced.ok) {",tt),
('6-stage-second-refusal',BO,"    if (second.ok) {\n      host","    if (second.ok || !second.ok) {\n      host",tt),
('7-window-kept',ST,"    if (window !== undefined) {","    if (window !== undefined && window[0] < 0) {",on),
('7-window-kept-towns',ST,"    if (window !== undefined) {","    if (window !== undefined && window[0] < 0) {",st),
('7-path-left',ST,"{ stop: { ...w.stop, path: x.path }, rings","{ stop: { ...w.stop }, rings",on),
('7-another-gate',ST,"given.includes(w.stop) && w.stop.gate === x.gate)","given.includes(w.stop))",on),
('8-stub-always',BO,"    if (wayThrough(kernel, key, q) !== null) continue;\n","    void wayThrough;\n",lg),
('8-width-not-passed',BO,"stops, wayHalfWidthCm: half, frame","stops, frame",lg),
('8-run-end-taken',ST,"i > 0 && i + 1 < run.length && r.x","i >= 0 && r.x",lg),
('8-two-corridors',ST,"    if ([...corridors.values()].some((x) => x.stop.halfWidthCm","    if (reach < 0 && [...corridors.values()].some((x) => x.stop.halfWidthCm",lg),
('8-direction',ST,"y: t.y + along.y * 100 }) ? {","y: t.y + along.y * 100 }) && reach < 0 ? {",lg),
('8-half-width',BO,"stops, wayHalfWidthCm: half, frame","stops, wayHalfWidthCm: half * 0.5, frame",cd),
('8-half-width-R3',BO,"stops, wayHalfWidthCm: half, frame","stops, wayHalfWidthCm: half * 0.5, frame",lg),
('9-every-edge',ST,"f !== faceOf.get(sideKey(b, a))) continue;","f !== faceOf.get(sideKey(a, b))) continue;",on),
('9-not-joined',ST,"      for (let j = runs.length - 1; j >= 0; j -= 1) {\n        const r = runs[j];","      for (let j = runs.length - 1; j >= runs.length; j -= 1) {\n        const r = runs[j];",on),
('9-every-enceinte',ST,"runPoints(k, key, { role: 'setback', entity })","['enceinte:1', entity].flatMap((e) => runPoints(k, key, { role: 'setback', entity: e }))",on),
('9-shortest-first',ST,"runs.sort((p, q) => q.lengthCm - p.lengthCm)","runs.sort((p, q) => p.lengthCm - q.lengthCm)",on),
('9-bound-dropped',BA,"strips.loose.filter((r) => r.lengthCm > strips.widthsCm.outer).length","strips.loose.length",lo),
('9-S5-count-dropped',BA,"          if (laid !== null) countLoose(laid.strips, ctx);\n","          void laid;\n",lo),
('3a-no-second-pass',TR,"      if (parted !== null) bases.push(","      if (parted !== null && ring.length < 0) bases.push(",['full',*co,'-t','frozen']),
('7-window-kept-P5',ST,"    if (window !== undefined) {","    if (window !== undefined && window[0] < 0) {",[Q+'strips.test.ts','-t','seed 1:']),
('7-window-kept-P6',ST,"    if (window !== undefined) {","    if (window !== undefined && window[0] < 0) {",[Q+'oneroad.test.ts','-t','P6']),
('7-window-kept-P6b',ST,"    if (window !== undefined) {","    if (window !== undefined && window[0] < 0) {",[Q+'oneroad.test.ts','-t','P6 two gates on one shared road, turned by (0.37|0.8) rad']),
('7-window-kept-P6c',ST,"    if (window !== undefined) {","    if (window !== undefined && window[0] < 0) {",[Q+'oneroad.test.ts','-t','P6 two gates on one shared road, turned by 1.2 rad']),
]
os.makedirs(S+'/mut',exist_ok=True)
for n,f,a,b,t in X:
    if len(sys.argv)>1 and n not in sys.argv[1:]: continue
    if os.path.exists(f'{S}/mut/{n}.rc'): continue
    # the mirror's sources and tests as the tree's
    subprocess.run(['rsync','-a','--delete',f'{T}/packages/layout/src/',f'{M}/packages/layout/src/']) if shutil.which('rsync') else (shutil.rmtree(f'{M}/packages/layout/src'),shutil.copytree(f'{T}/packages/layout/src',f'{M}/packages/layout/src'))
    shutil.rmtree(f'{M}/packages/layout/test'); shutil.copytree(f'{T}/packages/layout/test',f'{M}/packages/layout/test')
    s=open(f'{M}/{f}').read(); c=s.count(a)
    if c!=1: open(f'{S}/mut/{n}.bad','w').write(str(c)); print(n,'ANCHOR',c,flush=True); continue
    open(f'{M}/{f}','w').write(s.replace(a,b))
    env=dict(os.environ); bail=['--bail=1']
    if t[0]=='full': env['PLAT_SITE_SEEDS']='full'; t=t[1:]
    r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1',*bail,*t],cwd=M,env=env,capture_output=True,text=True)
    open(f'{S}/mut/{n}.log','w').write(r.stdout+r.stderr)
    shutil.copyfile(f'{T}/{f}',f'{M}/{f}'); assert filecmp.cmp(f'{T}/{f}',f'{M}/{f}',False)
    open(f'{S}/mut/{n}.rc','w').write(str(r.returncode))
    why=[l.strip()[:150] for l in (r.stdout+r.stderr).splitlines() if '→' in l or 'Error:' in l][:1]
    print(n,'KILLED' if r.returncode else 'SURVIVED',why,flush=True)
