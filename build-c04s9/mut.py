# mut.py <name>... : each mutant planted in the mirror, its test file run, the file restored and compared; out/mut/<name>.{log,rc}
import subprocess,sys,shutil,os,filecmp
M='/home/user/maps-scratch/waves/selfcheck-build-M0-c-04-fix-s9/plat'; T='/home/user/maps-architecture/plat'
G='packages/layout/src/growth/'; Y='packages/layout/test/growth/s5ab/'
O='/home/user/maps-scratch/waves/build-c04s9/out/mut'; os.makedirs(O,exist_ok=True)
B,R=G+'boundary.ts',G+'mainRoads.ts'
V={
# LINE 1
'l1-noheld':(B,"held: k >= 2 ? enclosure : null };","held: null };",['boundary']),
'l1-heldcopy':(B,"held: k >= 2 ? enclosure : null };","held: k >= 2 && enclosure !== null ? enclosure.slice() : null };",['boundary']),
'l1-selonly':(R,"{ enclosure: heldEnclosure(state), roundReachCm","{ enclosure: state.enclosure, roundReachCm",['held-unit','held']),
'l1-nowater':(R,"lattice.interior[u] !== 1 || (lattice.water[u] === 0 && !(T[u] < Infinity))","lattice.interior[u] !== 1 || lattice.water[u] !== 0 || !(T[u] < Infinity)",['held-unit']),
'l1-unreached':(R,"lattice.interior[u] !== 1 || (lattice.water[u] === 0 && !(T[u] < Infinity))","lattice.interior[u] !== 1",['held-unit']),
'l1-pinsplain':(B,"{ ...setAsked(b), pins }","{ ...(b.roundReachCm === undefined ? setAsked(b) : {}), pins }",['boundary']),
'l1-first':(B,"first: b.k === 1 } }","first: true } }",['boundary']),
'l1-unrounded':(R,"{ enclosure: heldEnclosure(state), roundReachCm: reachCm }","{ enclosure: heldEnclosure(state) }",['bar-1']),
'l1-growthstart':(R,"...(stageWalled(site, 1) ? { roundReachCm: edgeReachCm(site), held: null } : {}),","",['stage1','growth']),
# LINE 2
'l2-pins':(B,"return b.spanReachCm === undefined ? {} : { spanReachCm: b.spanReachCm };\n}","return b.spanReachCm === undefined ? {} : { spanReachCm: b.spanReachCm };\n}\nconst noSpan = (b: StageBoundary): StageBoundary => ({ ...b, spanReachCm: undefined }) as never;",None),
'l2-unasked':(R,"{ enclosure: state.enclosure, spanReachCm: reachCm }","{ enclosure: state.enclosure }",['later-towns','bar-1']),
# LINE 3
'l3-twinfirst':(R,"      if (gates.some((q) => d2(q, c.at) <= apart2)) {","      if (!insidePass && gates.some((q) => d2(q, c.at) <= apart2)) {",['later-roads']),
'l3-twincross':(R,"const gates = walled ? [...crossings.map((c) => c.at), ...out.map((x) => x.pick.at)] : [];","const gates = walled ? crossings.map((c) => c.at) : [];",['later-roads']),
'l3-notwin':(R,"      if (gates.some((q) => d2(q, c.at) <= apart2)) {","      if (gates.length < 0) {",['later-roads']),
'l3-nofloor-u':(R,": { floor: 'binding', outsideReach: ctx.outsideReach })",": { outsideReach: ctx.outsideReach })",['later-roads']),
'l3-floorpicks':(R,"near: opts.floor !== undefined && !keepsFloor(c.bearingCdeg, taken, n)","near: opts.floor !== undefined && !keepsFloor(c.bearingCdeg, taken.slice(crossings.length), n)",['spawn']),
'l3-redrawearlier':(R,"[...crossings, ...out.map((x) => x.pick), ...picks.slice(i + 1)]","[...crossings, ...out.map((x) => x.pick)]",['later-roads']),
'l3-redrawunmeasured':(R,"if (keepsFloor(c.bearingCdeg, bearings, n) === nearer || failed","if (failed",['later-roads']),
'l3-outsidewalled':(R,"...(walled ? { floor: 'preferred' } :","...(walled ? { floor: 'preferred', outsideReach: ctx.outsideReach } :",['later-roads']),
'l3-binding':(R,"...(walled ? { floor: 'preferred' } :","...(walled ? { floor: 'binding' } :",['later-roads']),
'l3-absent':(R,"...(walled ? { floor: 'preferred' } :","...(walled ? {} :",['later-towns']),
'l3-decks':(R,"state.rg.deckOf[e] === -1 ? w : Infinity","w",['later-roads']),
'l3-steps':(R,"const REDRAW_STEPS = 4;","const REDRAW_STEPS = 0;",['later-roads']),
'l3-sixteen':(R,"a < pick.alternatives.length && redraws","a < 16 && redraws",['later-roads']),
'l3-lastreason':(R,"        miss ??= r;","        miss = r;",['later-roads']),
'l3-noinside':(R,"for (const nearer of walled ? [false, true] : [false]) {","for (const nearer of [false]) {",['later-roads']),
'l3-bothkinds':(R,"for (const nearer of walled ? [false, true] : [false]) {","for (const nearer of [false, true]) {",['later-roads']),
'l3-nooutside':(R,": { floor: 'binding', outsideReach: ctx.outsideReach })",": { floor: 'binding' })",['later-roads']),
'l3-outpinned':(R,"  const pinned = picks.filter((p) => !p.outside).map((p) => p.at);","  const pinned = picks.map((p) => p.at);",['later-roads']),
'l3-notonce':(R,"return dest === null ? xs.length <= 1 :","return dest === null ? true :",['guards']),
'l3-enterfirst':(R,"      for (const w of outNodes) off[w] = 0;\n","",['later-roads']),
'l3-anysource':(R,"            if (inside && mask[n] === 1)","            if (mask[n] === 1)",['later-roads']),
'l3-border':(R,"    if (!pick.outside) {\n      line.push(pick.at);\n      held.push(true);\n    }\n","    line.push(pick.at);\n    held.push(true);\n",['growth']),
# LINE 4
'l3-stands':(R,"const stands = pinned || out.every(","const stands = pinned || true || out.every(",['later-roads']),
'l3-spanslope':(R,"edge: [u, v], bearingCdeg: bearingCdeg(at.x - centre.x, at.y - centre.y), outside: !inner","edge: [u, v], bearingCdeg: bearingCdeg(on.x - centre.x, on.y - centre.y), outside: !inner",['spawn']),
'l4-percandidate':(R,"PICK_JITTER * draw(c.bearingCdeg)","PICK_JITTER * stream.float01()",['spawn']),
'l4-noblock':(R,"  const block = Array.from({ length: DRAW_BLOCK_PICKS }, () => bearingDraws(stream));\n  const want = n - crossings.length;\n  if (want <= 0) return [];\n","  const want = n - crossings.length;\n  if (want <= 0) return [];\n  const block = Array.from({ length: DRAW_BLOCK_PICKS }, () => bearingDraws(stream));\n",['spawn']),
'l4-asneeded':(R,"Array.from({ length: DRAW_BLOCK_PICKS }, () => bearingDraws(stream));","Array.from({ length: Math.min(DRAW_BLOCK_PICKS, Math.max(0, n - crossings.length)) }, () => bearingDraws(stream));",['spawn']),
# LINE 5
'l5-edgegates':(R,"  const plan = planGates(kernel, key, water, crossings, c.line);","  const plan = planGates(kernel, key, water, xs, c.line);",['later-course']),
'l5-roadsaswater':(R,"course: { edge, crossings: c.crossings } }","course: { edge, crossings: crossings as never } }",['later-course']),
'l5-bandline':(R,"course: { edge, crossings: c.crossings } }","course: { edge: c.line, crossings: c.crossings } }",['later-course']),
'l5-refusal':(R,"    course = { ...report, laid: false, why: `${r.code} ${r.detail}` };","    return told(r, report);",['later-course']),
'l5-twogates':(R,"  if (new Set(crossings).size < crossings.length)","  if (crossings.length < 0)",['later-course']),
'l5-owncrossing':(R,"  if (lost >= 0) return not(","  if (lost >= 99) return not(",['later-course']),
'l5-secondinbatch':(R,"  const second = bandMoved(first) ? form(edge, xs, { plan: plan.value, bandSlackCm: BAND_SLACK_CM }) : first;","  const second = first;",['later-course']),
'l5-secondalways':(R,"  const second = bandMoved(first) ?","  const second = !first.ok ?",['later-course']),
'l5-secondrefusal':(R,"told(second.ok ? second : first, course)","told(second, course)",['later-course']),
'l5-further':(R,"traceLine(r.value.enceinte, kernel, key), laid.extra.plan.placed, 1)","laid.line, laid.extra.plan.placed, 1)",['later-course']),
'l5-furthergates':(R,"const roads = wayLines(kernel, state.ways.map((w) => w.id), key);","const roads = wayLines(kernel, laid.crossings.map((x) => x.way), key);",['later-course']),
'l5-points':(R,"  const line = c.line.map((q) => placed[c.gates.findIndex((g) => same(g, q))] ?? q);","  const line = c.line;",['later-course','bar-1']),
'l5-twotries':(B,"  if (opts.plan === undefined && bandMoved(traced)) {","  if (bandMoved(traced)) {",['later-course']),
'l5-planinbatch':(R,"  const plan = planGates(kernel, key, water, xs, edge);\n  if (!plan.ok) return err(plan.code, plan.detail);\n  const first = form(edge, xs, { plan: plan.value });","  const plan = planGates(kernel, key, water, xs, edge);\n  if (!plan.ok) return err(plan.code, plan.detail);\n  const first = form(edge, xs, {});",['later-course']),
}
V['l2-pins']=(B,"{ ...setAsked(b), pins }","{ ...(b.spanReachCm === undefined ? setAsked(b) : {}), pins }",['boundary'])
V['l3-twinfirst']=(R,None,None,['later-roads'])
def plant(n):
    f,a,b,_=V[n]; s=open(T+'/'+f).read()
    if n=='l3-twinfirst':
        a="    const take = (a: number): 'laid' | 'failed' | 'passed' => {"; assert s.count(a)==1
        s=s.replace(a,"    let insidePass = false;\n"+a)
        a="      if (gates.some((q) => d2(q, c.at) <= apart2)) {"; assert s.count(a)==1
        s=s.replace(a,"      if (!insidePass && gates.some((q) => d2(q, c.at) <= apart2)) {")
        a="      let redraws = 0;\n"; assert s.count(a)==1; s=s.replace(a,a+"      insidePass = nearer;\n")
    else:
        assert s.count(a)==1,(n,s.count(a)); s=s.replace(a,b)
    open(M+'/'+f,'w').write(s)
names=sys.argv[1:] or list(V)
for n in V: # all plantable
    plant(n); f=V[n][0]; shutil.copyfile(T+'/'+f,M+'/'+f)
for n in names:
    if os.path.exists(f'{O}/{n}.rc'): continue
    f=V[n][0]; plant(n); res=[]
    for t in V[n][3]:
        r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--bail=1',f'{Y}{t}.test.ts'],cwd=M,capture_output=True,text=True)
        open(f'{O}/{n}.log','a').write(r.stdout+r.stderr); res.append((t,r.returncode))
        if r.returncode!=0: break
    shutil.copyfile(T+'/'+f,M+'/'+f); assert filecmp.cmp(T+'/'+f,M+'/'+f,shallow=False)
    open(f'{O}/{n}.rc','w').write(' '.join(f'{a}:{b}' for a,b in res)); print(n,'RED' if res[-1][1] else 'GREEN',res,flush=True)
