import subprocess,sys,os,json,shutil
P='/home/user/maps-architecture/plat/packages/kernel/'; MR='/home/user/maps-scratch/waves/selfcheck-build-M0-a-05-fix-s18/plat'; M=MR+'/packages/kernel/'
OUT='/home/user/maps-scratch/waves/build-M0-a-05-fix-s18/mutants/'; os.makedirs(OUT,exist_ok=True)
S='src/insert/'; T='test/insert/step3-5/'
IC,SR,ST,RW=S+'insertChain.ts',S+'snapRound.ts',S+'stretch.ts',S+'rewalk.ts'
g=['gates']; 
R=[
('G-OFF',IC,[("      rollback(ctx, log, from);\n      const pa = dec.points[aIdx];","      rollback(ctx, log, from);\n      if (dec.points.length > 0) return null;\n      const pa = dec.points[aIdx];")],['gates']),
('G-ALONE',SR,[("          if (needs.length > 2) open = false;","          if (needs.length > 0) open = false;")],['gates']),
('G-ONE',SR,[("          if (needs.length > 2) open = false;","          if (needs.length > 1) open = false;")],['gates']),
('G-NEAR',SR,[("        if (!charge(tx, INSERT_PLACEMENT_CANDIDATES, 1)) return workLimitHit(INSERT_PLACEMENT_CANDIDATES);\n        // (iii): every other","        { const dx = pb.x - pa.x; const dy = pb.y - pa.y; const tt0 = ((ax - pa.x) * uy - (ay - pa.y) * ux) / (dx * uy - dy * ux); const ex = pa.x + tt0 * dx - qx; const ey = pa.y + tt0 * dy - qy; if (!(ex * ex + ey * ey <= ATTRACT * ATTRACT)) continue; }\n        if (!charge(tx, INSERT_PLACEMENT_CANDIDATES, 1)) return workLimitHit(INSERT_PLACEMENT_CANDIDATES);\n        // (iii): every other")],['gates']),
('G-NOFREE',IC,[("const PORT_SPOTS = 96;","const PORT_SPOTS = 0;")],['gates']),
('G-NOVERT',SR,[("    if (v !== ends.a && v !== ends.b && (!usable.has(v)","    if (v !== ends.a && v !== ends.b && (v >= 0 || !usable.has(v)")],['gates']),
('G-UNJUDGED',IC,[("          if (breach === null && !outsideL0(ctx, from)","          if (!outsideL0(ctx, from)")],['gates']),
('G-EARLY',IC,[("              if (ctx.fifth == null || re.code === 'E_WORK_LIMIT' || byPorts(","              if (re.code === 'E_WORK_LIMIT' || byPorts(")],['router']),
('G-FIRST',IC,[(" fifth = attempt(true, null, true, true);"," void 0;")],['gates']),
('G-TWIST',IC,[("    if (ctx.fifth?.viaPorts === true && ctx.fifth.twisted === true) return","    if (ctx.fifth?.viaPorts === true && ctx.fifth.twisted === true && dec.points.length < 0) return")],['gates']),
('G-L0',IC,[("    if (ctx.fifth != null && outsideL0(ctx, m)) return false;\n","")],['gates']),
('G-CLASS',SR,[("  const optional = 'refuse' in classOutcome(ctx.cls, 'acuteCorner');","  const optional = 'refuse' in classOutcome(ctx.cls, 'acuteCorner') && edges.length < 0;")],['gates','router']),
('LVL-OFF',IC,[(" && beyondL0()) result ="," && n < 0) result =")],['gates']),
('LVL-NEAR',IC,[("      if (!inBound) return true;","      if (!inBound || dec.points.length > 0) return true;")],['gates']),
('C-SPLIT',T+'certificate.ts',[("rules: Rules = {}): Cut | null {","rulesIn: Rules = {}): Cut | null {\n  const rules: Rules = { split: false, ...rulesIn };")],['certificate']),
('C-CONF',T+'certificate.ts',[("rules: Rules = {}): Cut | null {","rulesIn: Rules = {}): Cut | null {\n  const rules: Rules = { conflict: false, ...rulesIn };")],['certificate']),
('C-SHARE',T+'certificate.ts',[("rules: Rules = {}): Cut | null {","rulesIn: Rules = {}): Cut | null {\n  const rules: Rules = { share: false, ...rulesIn };")],['certificate']),
('C-ALONE',T+'certificate.ts',[("rules: Rules = {}): Cut | null {","rulesIn: Rules = {}): Cut | null {\n  const rules: Rules = { joint: false, ...rulesIn };")],['certificate']),
('C-PAIR',T+'certificate.ts',[("rules: Rules = {}): Cut | null {","rulesIn: Rules = {}): Cut | null {\n  const rules: Rules = { pair: false, ...rulesIn };")],['certificate']),
('C-LEAK',T+'certificate.ts',[("rules: Rules = {}): Cut | null {","rulesIn: Rules = {}): Cut | null {\n  const rules: Rules = { leak: false, ...rulesIn };")],['certificate']),
('C-RIM',T+'certificate.ts',[("rules: Rules = {}): Cut | null {","rulesIn: Rules = {}): Cut | null {\n  const rules: Rules = { rim: false, ...rulesIn };")],['certificate']),
('P5-INSIDE',IC,[("      if (reentered(fourth) || fourth.ok) return fourth;\n","      if (reentered(fourth) || fourth.ok) return fourth;\n      ctx.chainPath = 'back';\n      const inner = attempt(true, null, true);\n      ctx.fifth = null;\n      ctx.chainPath = mode;\n      if (inner.ok) return inner;\n")],['fifthPass']),
('P5-NOEXT',IC,[("let fifth = attempt(true, null, true);","let fifth = attempt(false, null, true);")],['fifthPass']),
('P5-ENDRULES',IC,[("    ctx.chainPath = 'back';\n    ctx.endRules = true;\n","    ctx.chainPath = 'back';\n    ctx.endRules = false;\n")],['fifthPass']),
('DEPTH',SR,[("(ctx.strip ?? ctx.fifth ?? null) !== null ? MAX_DEPTH_THIRD","(ctx.strip ?? null) !== null ? MAX_DEPTH_THIRD")],['fifthPass']),
('FAR2',IC,[("found.filter((f) => f.d > RELAND_SQ).slice(0, RELAND_MAX)","found.filter((f) => f.d > RELAND_SQ).slice(0, 2)")],['reentry']),
('ANCHOR-V',ST,[("    if (beyondFifth(ctx, X[v], Y[v])) continue;\n","")],['stretch']),
('ANCHOR-J',ST,[("      if (beyondFifth(ctx, join.x, join.y) || beyondFifth(ctx, leave.x, leave.y)) continue;\n","")],['stretch']),
('F-FIRST',T+'fidelity.ts',[("segs: g.pts.flatMap((a) => h.pts.map((b) => [a, b] as const))","segs: [[g.pts[0], h.pts[0]] as const]")],['gates']),
('F-WIDE',T+'fidelity.ts',[("const FIDELITY_SQ = 8 * 26 * 26;","const FIDELITY_SQ = (2 * Math.SQRT2 * 26 + 26) ** 2;")],['gates']),
('E-TIES-Y',IC,[("    all.sort((u, w) => u.d - w.d || u.at.y - w.at.y || u.at.x - w.at.x);","    all.sort((u, w) => u.d - w.d || w.at.y - u.at.y || u.at.x - w.at.x);")],['router']),
('STALE-CUT',IC,[("      // Every column read is `p.vertices`' as it stands","      const X = p.vertices.x;\n      const Y = p.vertices.y;\n      void X;\n      void Y;\n      // Every column read is `p.vertices`' as it stands")],['fifthPass']),
('MK-2',RW,[("    const box = segmentBox(X[a], Y[a], X[b], Y[b], REACH);\n    const own","    const box = segmentBox(X[a], Y[a], X[b], Y[b], 1);\n    const own")],['sliver']),
('WALK-DEG',T+'walk.ts',[("      if (seen.has(w) && !closes) continue;\n","")],['gates']),
]
only=sys.argv[1:] 
subprocess.run(f'rm -f {M}{T}zz*.ts; cp {P}src/insert/*.ts {M}src/insert/; rm -rf {M}test/insert/step3-5; cp -r {P}test/insert/step3-5 {M}test/insert/step3-5',shell=True,check=True)
for name,f,reps,tests in R:
    if only and name not in only: continue
    if os.path.exists(OUT+name+'.rc') and not only: continue
    src=open(P+f).read(); s=src
    for a,b in reps:
        assert s.count(a)==1,(name,s.count(a)); s=s.replace(a,b)
    open(M+f,'w').write(s)
    log=OUT+name+'.log'
    cmd=['corepack','pnpm','exec','vitest','run','--project','kernel','--maxWorkers=1']+[f'packages/kernel/{T}{t}.test.ts' for t in tests]
    rc=subprocess.run(cmd,cwd=MR,stdout=open(log,'w'),stderr=subprocess.STDOUT).returncode
    shutil.copy(P+f,M+f); assert open(M+f).read()==src
    red=[l.strip() for l in open(log) if l.strip().startswith('×')]
    open(OUT+name+'.rc','w').write(str(rc))
    print(name,'KILLED' if rc else 'SURVIVES',len(red),' | '.join(r[2:90] for r in red[:3]),flush=True)
