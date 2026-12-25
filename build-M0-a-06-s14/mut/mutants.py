import subprocess,sys,json,os,shutil,filecmp
T='/home/user/maps-architecture/plat/'; M='/home/user/maps-scratch/waves/selfcheck-build-M0-a-06-fix-s14/plat/'; W='/home/user/maps-scratch/waves/build-M0-a-06-s14/'
R='packages/kernel/src/tx/relevel.ts'; I='packages/kernel/src/invariants/whole.ts'
L1=['packages/kernel/test/tx/demotion.test.ts','packages/kernel/test/tx/hardening.test.ts']; L2=['packages/kernel/test/invariants/fixtures.test.ts']
CUTKEY=[("  const cutOf = (lv: Level, parent: FaceId, rings: readonly HalfEdgeId[]): Cut => {","  const cutOf = (lv: Level, parent: FaceId, rings: readonly HalfEdgeId[], side: HalfEdgeId = -1): Cut => {")]
mut={
 'P00-head':(R,'BASE',L1),
 'P01-holes-out-of-containment':(R,[("  return r.outlines.every((o, i) => goesRound(p, o, h) === (i === 0));","  return goesRound(p, r.outlines[0], h);")],L1),
 'P02-other-sides-left-out':(R,CUTKEY+[("    const had = cuts.get(k);\n    if (had !== undefined) return had;\n",""),("filter((q) => q.level === lv);","filter((q) => q.level === lv && q.h === side);"),("    for (const q of sides) heldBy.get(k)?.delete(q);\n",""),("cutOf(lv, parent, rings);","cutOf(lv, parent, rings, plan.h);")],L1),
 'P03-nested-hole-kept':(R,[("if (o !== i && (best","if (o !== i && cycles[o].area > 0 && (best")],L1),
 'P04-coarsest-first':(R,[("for (let m = plan.level - 1; m >= plan.old && holder === undefined; m--)","for (let m = plan.old as number; m < plan.level && holder === undefined; m++)")],L1),
 'P05-next-above-only':(R,[("m >= plan.old && holder === undefined; m--","m >= plan.level - 1 && holder === undefined; m--"),("    else check(plan.old === 0, `a side of an edge demoted from L${plan.old} to L${plan.level} lies in no record's face`);\n","")],L1),
 'P06-holder-not-moved':(R,[("    for (const q of heldIn(lv - 1, parent)) if (regionHolds(p, made, q.h)) give(q, made);\n","")],L1),
 'P07-own-child-sides-not-moved':(R,[("      for (const q of heldIn(m - 1, parent)) give(q, { level: m as Level, f });\n","")],L1),
 'P08-records-read-again':(R,[("    const regions = kept[level] ?? [","    const regions = kept[-1] ?? [")],L1),
 'P09-cycles-walked-again':(R,[("    if (had !== undefined) return had;\n    const cycles","    const cycles"),("    for (const q of sides) heldBy.get(k)?.delete(q);\n","")],L1),
 'P10-rings-left-out':(R,[("[...sides.map((q) => q.h), ...rings]","sides.map((q) => q.h)")],L1),
 'P11-outline-before-outer':(R,[("(a.area === -b.area && a.area > 0)","(a.area === -b.area && a.area < 0)")],L1),
 'P12-order-without-level':(R,[("plans.slice().sort((a, b) => a.level - b.level\n    || ","plans.slice().sort((a, b) => ")],L1),
 'P13-holes-not-listed':(R,[("[outer, ...holesOf[outer]].map","[outer].map")],L1),
 'P14-made-not-skipped':(R,[(" || madeOn[lv].has(plan.h)) continue;",") continue;")],L1),
 'P15-kept-not-skipped':(R,[("if (coveredBy[lv].has(plan.h) || madeOn","if (madeOn")],L1),
 'P16-own-child-without-holes':(R,[("rings[0], rings.slice(1));","rings[0], []);")],L1),
 'P17-kept-rings-free':(R,[("      const rings = faceWalk(p, level, f);\n      chargeTx(t, TX_FACES_WALKED, rings.length);\n      return {","      const rings = faceWalk(p, level, f);\n      return {")],L1),
 'P18-cut-free':(R,[("    chargeTx(t, TX_FACES_WALKED, cycles.length);\n    // Cycle o round","    // Cycle o round")],L1),
 'P19-old-level-only':(R,[("for (let m = plan.level - 1; m >= plan.old","for (let m = plan.old as number; m >= plan.old")],L1),
 'P20-demoted-to-level-not-seen':(R,[("(demoted.get(h >> 1) ?? T.level[h >> 1]) === up","T.level[h >> 1] === up")],L1),
 'R00-row-off':(I,[("return verdict(row, subjects, [...out].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)), m);","return verdict(row, subjects, [], m);")],L2),
 'R01-outer-rings-only':(I,[("        for (const ring of rings) {\n          for (const h of ring) {\n            if (by","        for (const ring of rings) {\n          for (const h of ring) {\n            if (ring !== rings[0]) { by[h] = f; continue; }\n            if (by")],L2),
 'R02-ii-off':(I,[("        if (own && (outer || level > 0)) out.add(","        if (own && (outer || level > 0)) void (")],L2),
 'R03-iii-off':(I,[("else if (!outer && held(level, h)) out.add(","else if (!outer && held(level, h)) void (")],L2),
 'R04-iv-off':(I,[("for (const x of misplaced(p, rings))","for (const x of misplaced(p, rings).slice(0, 0))")],L2),
 'R05-other-side-not-left-out':(I,[("      if (rings.some((ring) => ring.includes(h ^ 1))) return false;\n","")],L2),
 'R06-L2-only':(I,[("    for (const level of LEVELS) {\n      const by","    for (const level of [2] as const) {\n      const by")],L2),
 'R07-outer-winding-off':(I,[("    if (i === 0) return !outer[0];","    if (i === 0) return false;"),("return outer[0] ? [] : [0];","return [];")],L2),
 'R08-twice-off':(I,[("        if (twice.length > 0) out.add(","        if (twice.length > 0) void (")],L2),
 'R09-L0-outline-off':(I,[("else if (!outer && held(level, h))","else if (!outer && !own && held(level, h))")],L2),
 'R10-hole-in-hole-off':(I,[(" || rings.some((_r, k) => k > 0 && k !== i && inside(i, k));",";")],L2),
 'R11-hole-winding-off':(I,[("return outer[i] || !inside(i, 0)","return !inside(i, 0)")],L2),
 'R12-L0-outside-asked':(I,[("(outer || level > 0)","(outer || level >= 0)")],L2),
 'R13-not-at-save':(I,[("return [references(plat, ctx), faceRecords(plat)].map","return [references(plat, ctx)].map")],L2),
 'R14-not-at-stage-end':(I,[("    faceRecords(plat),\n","")],L2),
 'R15-not-in-CI':(I,[(", ...batch, faceRecords(plat)]",", ...batch]")],L2),
 'R21-before-the-batch-rows':(I,[(", ...batch, faceRecords(plat)]",", faceRecords(plat), ...batch]")],L2),
 'R16-before-references':(I,[("    references(plat, ctx),\n    faceRecords(plat),\n","    faceRecords(plat),\n    references(plat, ctx),\n")],L2),
 'R17-positive-ring-a-hole':(I,[("else if (!outer && held(level, h))","else if (held(level, h))")],L2),
 'R18-holes-out-of-held':(I,[("return rings.every((ring, i) => insideDoubledRing(pointsOf(ring), X[a] + X[b], Y[a] + Y[b]) === (i === 0));","return insideDoubledRing(pointsOf(rings[0]), X[a] + X[b], Y[a] + Y[b]);")],L2),
 'R19-shared-off':(I,[("        if (shared.length > 0) out.add(","        if (shared.length > 0) void (")],L2),
 'R20-inside-outer-off':(I,[("return outer[i] || !inside(i, 0) ||","return outer[i] ||")],L2),
}
sel=sys.argv[1:]
for k,(f,ed,tests) in mut.items():
    if sel and not any(k.startswith(x) for x in sel): continue
    rc=W+'mut/'+k+'.rc'
    if os.path.exists(rc) and not sel: continue
    s=open(T+f).read()
    if ed=='BASE': s=open(W+'base/plat/'+f).read()
    else:
        for a,b in ed:
            assert s.count(a)==1,(k,s.count(a),a)
            s=s.replace(a,b)
    open(M+f,'w').write(s)
    j=W+'mut/'+k+'.json'
    r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--project','kernel','--reporter=default','--reporter=json','--outputFile='+j]+tests,cwd=M,stdout=open(W+'mut/'+k+'.log','w'),stderr=subprocess.STDOUT)
    shutil.copyfile(T+f,M+f); assert filecmp.cmp(T+f,M+f,shallow=False)
    d=json.load(open(j)); red=[a['title'] for t in d['testResults'] for a in t['assertionResults'] if a['status']=='failed']
    open(rc,'w').write(str(r.returncode)); print(k,'rc',r.returncode,'red',len(red),'of',d['numTotalTests'],'|',' ; '.join(x[:60] for x in red[:4]),flush=True)
