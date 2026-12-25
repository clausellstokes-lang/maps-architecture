import sys
M='/home/user/maps-scratch/waves/build-M0-a-05-fix-s18/mutmirror/plat/packages/kernel/src/insert/'
def patch(f,reps):
    s=open(M+f).read()
    for a,b in reps:
        assert s.count(a)==1,(f,s.count(a),a[:70]); s=s.replace(a,b)
    open(M+f,'w').write(s)
mu=lambda n:"((globalThis as { __mut?: string }).__mut === '%s')"%n
ev=lambda n:"(((globalThis as { __ev?: Record<string, number> }).__ev ??= {})['%s'] = ((globalThis as { __ev?: Record<string, number> }).__ev?.['%s'] ?? 0) + 1)"%(n,n)
patch('insertChain.ts',[
("    for (const anchored of [false, true]) {","    for (const anchored of "+mu('S-ANCH')+" ? [false] : "+mu('S-PLAIN')+" ? [true] : [false, true]) {"),
("      if (r8.ok && kept()) return r8;","      if (r8.ok && kept()) { "+ev('r8kept')+"; return r8; }"),
("found.filter((f) => f.d > RELAND_SQ).slice(0, RELAND_MAX)","found.filter((f) => f.d > RELAND_SQ).slice(0, "+mu('FAR2')+" ? 2 : RELAND_MAX)"),
("""    ctx.endRules = true;
    let fifth = attempt(true, null, true);
    if (""","""    ctx.endRules = !"""+mu('P5-ENDRULES')+""";
    """+ev('fifth')+""";
    let fifth = attempt(!"""+mu('P5-NOEXT')+""", null, true);
    if (fifth.ok) """+ev('fifthok')+""";
    if (!"""+mu('NOSECOND')+""" && """),
("  if (!result.ok && boundRefusal(result) && !reentered(result)) {\n    ctx.chainPath = 'back';","  if (!"+mu('P5-INSIDE')+" && !result.ok && boundRefusal(result) && !reentered(result)) {\n    ctx.chainPath = 'back';"),
("      if (reentered(fourth) || fourth.ok) return fourth;\n","""      if (reentered(fourth) || fourth.ok) return fourth;
      if ("""+mu('P5-INSIDE')+""") {
        ctx.chainPath = 'back';
        ctx.endRules = true;
        let fifth = attempt(true, null, true);
        if (!fifth.ok && (!reentered(fifth) || ctx.fifth?.gated === true) && fifth.code !== 'E_WORK_LIMIT') fifth = attempt(true, null, true, true);
        ctx.fifth = null;
        ctx.chainPath = mode;
        if (fifth.ok) return fifth;
      }
"""),
("      for (let tried = 0; tried < GATE_PATHS; tried++) {","      if ("+mu('G-OFF')+") return null;\n      for (let tried = 0; tried < GATE_PATHS; tried++) {"),
])
patch('snapRound.ts',[
("check(depth <= ((ctx.strip ?? ctx.fifth ?? null) !== null ? MAX_DEPTH_THIRD : MAX_DEPTH), 'the router does not converge');",
 "if (depth === 513 && ctx.fifth != null) "+ev('deep')+";\n  check(depth <= ((("+mu('DEPTH')+" ? ctx.strip : ctx.strip ?? ctx.fifth) ?? null) !== null ? MAX_DEPTH_THIRD : MAX_DEPTH), 'the router does not converge');"),
])
