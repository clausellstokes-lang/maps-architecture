import subprocess,sys,json,shutil,os
A='/home/user/maps-architecture/plat/packages/layout/src/enceinte/'
B='/home/user/maps-scratch/waves/selfcheck-build-M0-c-02-fix-s10/plat/'
S=B+'packages/layout/src/enceinte/'; D='/home/user/maps-scratch/waves/build-M0-c-02-s10/mut/'; os.makedirs(D,exist_ok=True)
E='packages/layout/test/enceinte/'
M=[
 # name, file, old, new, tests
 ('L2 strips lines without exact','strips.ts',"buffer([closedTrace], w, 'round', 'round', { by: 'exact' })","buffer([closedTrace], w, 'round', 'round')",'words'),
 ('L2 corridors without exact','strips.ts',"s.halfWidthCm, 'round', 'flat', { by: 'exact' })","s.halfWidthCm, 'round', 'flat')",'words'),
 ('L4 union on the overlay','rungs.ts',"'nonzero', { by: 'exact' })","'nonzero', { by: 'overlay' })",'words'),
 ('L4 merge left out','rungs.ts',"value: thinned(placed, pins)","value: placed",'fwall'),
 ('L4 union rung left out','trace.ts',"  if (defect !== null) {\n    // A line whose","  if (defect !== null && line.length < 0) {\n    // A line whose",'fwall'),
 ('L3 band against the line','trace.ts',"(laid === undefined ? boundary : laid.edge)","(laid === undefined ? boundary : laid.line)",'laid'),
 ('L3 band against the boundary argument','trace.ts',"(laid === undefined ? boundary : laid.edge)","(boundary)",'laid'),
 ('L3 slice with its old gates','commit.ts',"    if (r.ok) return told(r, course);\n","    if (r.ok) return told({ ...r, value: { ...r.value, slice } }, course);\n",'laid'),
 ('L3 reason dropped','commit.ts',"laid: false, why: `${r.code} ${r.detail}` };","laid: false };",'laid'),
 ('L3 call without the frame','commit.ts',"    frame: { ring: site.frameRing, clearanceCm: stripWidths(site.tables.table('walls').row('era.default')).outer },\n","",'laid'),
 ('L3 gate angle unread','trace.ts',"  if (sharp !== undefined) return","  if (sharp !== undefined && n < 0) return",'laid'),
 ('L3 self-touch and core unread','trace.ts',"  if (defect !== null) return { ok: false, code: 'E_SELF_INTERSECT', detail: defect","  if (defect !== null && line.length < 0) return { ok: false, code: 'E_SELF_INTERSECT', detail: defect",'laid'),
 ('L3 short side refused by the bound','trace.ts',".filter((i) => sideDeparture(line[i], line[i + 1 === line.length ? 0 : i + 1], ring0, limit) > limit)","",'laid'),
 ('L3 laid line smoothed','trace.ts',"laid === undefined ? smoothedLine(","laid === undefined || laid !== undefined ? smoothedLine(",'laid'),
 ('L3 two batches','commit.ts',"wallOf(s, partsOfBatch(k, o), arena,","wallOf(s, k, arena,",'laid'),
 ('L3 refusal of a part swallowed','commit.ts',"warnings: r.warnings } : err(r.code, r.detail);\n  };\n  return Object.freeze","warnings: r.warnings } : { ok: true, value: { record: null, value: null as never }, warnings: [] };\n  };\n  return Object.freeze",'laid'),
 ('L3 own crossing unasked','commit.ts',"  if (lost >= 0) return","  if (lost >= 99) return",'laid'),
 ('L3 crossings read on the route alone','commit.ts',"streetCrossings(roadOf(slice, r), c.line)","streetCrossings(r.nodes.map((n) => slice.lattice.points[n]), c.line)",'laid'),
 ('L3 course refused, slack tried on it','commit.ts',"    if (r.ok) return told(r, course);\n","    if (r.ok) return told(r, course);\n    const again = form(laid.slice, { laid: laid.line, bandSlackCm: BAND_SLACK_CM });\n    if (again.ok) return told(again, course);\n",'laid'),
 ('L3 fallback on the moved slice','commit.ts',"  const first = form(slice, {});","  const first = form(laid?.slice ?? slice, {});",'laid'),
 ('L3 spacing inlined','trace.ts',"Math.round(t.num('trace', 'pointSpacingM') * 100)","7000",'laid'),
 ('L3 crossing of the course not taken','trace.ts',"crossings: [...laid.crossings], keep","crossings: [], keep",'laid'),
 ('L5 union: any refusal is empty','trace.ts',"    if (!un.ok && !(un.code","    if (!un.ok && line.length < 0 && !(un.code",'words'),
 ('L5 strips: any refusal is collapsed','strips.ts',"b.code === 'E_DEGENERATE' && b.detail === 'empty' ? collapsed : err(b.code, b.detail)","collapsed",'words'),
 ('L5 strips: empty keeps empty','strips.ts',"b.code === 'E_DEGENERATE' && b.detail === 'empty' ? collapsed : err(b.code, b.detail)","err(b.code, b.detail)",'words'),
 ('L5 simplify refusal untold','trace.ts',"...(simple.refused === null ? {} : { refused: simple.refused })","...{}",'words'),
 ('L5 simplify refusal in the rung untold','trace.ts',"...(refused === null ? {} : { simplifyRefused: refused })","...{}",'words'),
 ('L5 empty side let through','strips.ts',"  if (inW.inner.length === 0 || outW.outer.length === 0) return collapsed;\n","",'words'),
 ('pocket classed by winding','strips.ts',"(inside(trace, ring[0]) ? inner : outer)","(area2(ring) < 0 ? inner : outer)",'strips'),
]
only=sys.argv[1:] 
for i,(n,f,a,b,t) in enumerate(M):
    if only and str(i) not in only: continue
    rc=D+f'{i}.rc'
    if os.path.exists(rc) and not only: continue
    s=open(A+f).read(); assert s.count(a)==1,(n,s.count(a))
    open(S+f,'w').write(s.replace(a,b))
    r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=json',f'--outputFile={D}{i}.json',*[E+x+'.test.ts' for x in t.split()]],cwd=B,capture_output=True,text=True)
    shutil.copyfile(A+f,S+f)
    try:
        j=json.load(open(D+f'{i}.json')); red=[x['fullName'] for q in j['testResults'] for x in q['assertionResults'] if x['status']=='failed']; msg=[q.get('message','')[:100] for q in j['testResults'] if q['status']!='passed']
    except Exception as e: red=['?'];msg=[str(e)]
    open(rc,'w').write(f"{r.returncode} {n} | {len(red)} red | {red[0][:150] if red else msg}\n"); print(open(rc).read(),end='',flush=True)
