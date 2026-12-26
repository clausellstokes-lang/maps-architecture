import subprocess,sys,os,shutil,filecmp,re,json
T='/home/user/maps-architecture/plat/'; M='/home/user/maps-scratch/waves/selfcheck-build-M0-a-09-fix-s23/plat/'; O='/home/user/maps-scratch/waves/s23/mut/'
os.makedirs(O,exist_ok=True)
BU='packages/kernel/src/arr/bandUnion.ts'; K='packages/kernel/src/arr/kerb.ts'; B='packages/kernel/test/arr/bands/'; TK='packages/testkit/test/kernel/arr-bands/'
H=B+'hardening-s23.test.ts'
W="if ([q, ...rest.slice(0, from)].some((z) => nearestOn(z, c, next).d2 > ATTRACT_SQ)) break;"
MU={
'1a':(BU,[("        if (routeVertex(read.rings, q)) continue;\n","")],[H]),
'1a-on':(BU,[("return rings.some((r) => r.some((z) => z.x === q.x && z.y === q.y));","return onBoundary(rings, q);")],[H]),
'1b':(BU,[("    if (!pinned.has(key)) return ok({ reads, retry: [key], alongs }, warnings);\n","")],[H]),
'1c-len':(BU,[(W,"if ([q, ...rest.slice(0, from)].some((z) => dist2(z.x, z.y, c.x, c.y) > ATTRACT_SQ)) break;")],[H]),
'1c-out':(BU,[("          if (!onBoundary(outline, on(d)) || !onBoundary(outline, on(d - step * 0.5))) break;\n","")],[H]),
'1c-drop':(BU,[("          while (from < rest.length - 1 && dist2(rest[from].x, rest[from].y, c.x, c.y) <= d * d) from += 1;\n","")],[H]),
'1c-width':(BU,[("          "+W+"\n","")],[H]),
'1c-first':(BU,[("rest.length === 0 || pieceWidth(rings, q) <= LATTICE.attractCm ? ok(null)","rest.length === 0 ? ok(null)")],[H]),
'1-judge':(B+'support.ts',[("    } else if (c.kind === 'slid') {","    } else if (c.kind === ('none' as string)) {")],[H]),
'2':(BU,[("  const s = shareInside(p, level, c, kerbRings);\n  return s === null ? null : s > 0.5;","  if (level === 1) {\n    const q = interiorPoint(p, level, c);\n    return q === null ? null : windsRound(kerbRings, q);\n  }\n  const s = shareInside(p, level, c, kerbRings);\n  return s === null ? null : s > 0.5;"),("exactRead, ladderLog, nearestOn,","exactRead, interiorPoint, ladderLog, nearestOn,")],[H]),
'3-plant':(K,[("/** One operation's outcome:","export const ladderRead = 0;\n/** One operation's outcome:")],[B+'gone.test.ts']),
'4-second':(BU,[("  const second = engineRun(t, faces, spec);","  const second = engineRun(t, faces, { ...spec, readBy: { read: readKerb, again: false } });")],[B+'ladder.test.ts']),
'4-first':(BU,[("engineRun(t, faces, { ...spec, readBy: { read: exactRead, again: false } });","engineRun(t, faces, { ...spec, readBy: { read: readKerb, again: false } });")],[H]),
'4-undo':(BU,[("    if (!run.ok) return rollback(t, save, run);","    if (!run.ok) return run;")],[B+'ladder.test.ts']),
'4-undo-plant':(BU,[("first = rollback(t, planted, err('E_INVARIANT', 'planted: the first rung refuses'));","first = err('E_INVARIANT', 'planted: the first rung refuses');")],[B+'ladder.test.ts']),
'4-kerb':(K,[("    const x = switchedOn(openTx(tx).plat) === null ? null : exactRead(tx, face, widths);\n    if (x !== null && x.ok) return ok(x.value.kerb, x.value.warnings);\n","")],[B+'exactread.test.ts']),
'4-kerb-refusal':(K,[("    if (x !== null && x.ok) return ok(x.value.kerb, x.value.warnings);","    if (x !== null) return x.ok ? ok(x.value.kerb, x.value.warnings) : err(x.code, x.detail);")],[B+'exactread.test.ts']),
'5':(B+'definition.ts',[("const on = 2 * HOT_PIXEL_CM;","const on = HOT_PIXEL_CM;")],[B+'derived.test.ts','-t','Q295']),
'6-dist':(B+'derived.test.ts',[("  const drawn = [text(placed[0]), text(placed[placed.length - 1])];\n","  if (legGap(placed) > LATTICE.attractCm) return null;\n  const drawn = [text(placed[0]), text(placed[placed.length - 1])];\n")],[B+'derived.test.ts','-t','a folded way']),
'6-seed':(TK+'agreement-corridor.test.ts',[("bandParams('deadEnd', runs),","{ numRuns: runs },")],[TK+'harness.test.ts']),
'6-family':(TK+'support.ts',[("fuzzParams(`arr-bands/agreement/${op}`)","fuzzParams('arr-bands/agreement')")],[TK+'harness.test.ts']),
'7-strict':(K,[("return along > 0 && along < l2 ? div(along, l2) : null;","return along >= 0 && along <= l2 ? div(along, l2) : null;")],[H]),
'7-round':(K,None,[B+'derived.test.ts','-t','LINE 7']),
}
def junction(s):
    m=re.search(r"function junctionEnd\([^\n]*\n",s); assert m,'junctionEnd'; return s[:m.end()]+"  if (Math.abs(1) === 1) return false;\n"+s[m.end():]
for name in (sys.argv[1:] or list(MU)):
    if os.path.exists(O+name+'.rc'): print(name,open(O+name+'.rc').read().strip()); continue
    f,subs,tests=MU[name]
    s=open(T+f).read()
    if subs is None: s=junction(s)
    else:
        for a,b in subs:
            assert s.count(a)==1,(name,s.count(a),a[:70]); s=s.replace(a,b)
    open(M+f,'w').write(s)
    try: r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--bail=1','--project','testkit' if 'testkit' in tests[0] else 'kernel',*tests],cwd=M,capture_output=True,text=True,env={**os.environ,'PLAT_FUZZ_RUNS':'1000',**({} if name.startswith('6-') else {'PLAT_FUZZ_SEED':'20261226'})})
    finally: shutil.copy2(T+f,M+f)
    assert filecmp.cmp(T+f,M+f,False)
    out=re.sub(r'\x1b\[[0-9;]*m','',r.stdout+r.stderr); open(O+name+'.log','w').write(out)
    first=[l.strip()[:170] for l in out.splitlines() if re.match(r'\s*(×|FAIL)',l)]
    v=('KILLED ' if r.returncode else 'SURVIVED ')+(first[0] if first else '')
    open(O+name+'.rc','w').write(v); print(name,v,flush=True)
