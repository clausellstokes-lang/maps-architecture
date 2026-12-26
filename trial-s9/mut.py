import subprocess,re,os,sys
W='/home/user/maps-scratch/s9-wt/plat/'; F=W+'packages/site/src/water/polygons.ts'; good=open(F).read()
M=[
('L1 today\'s fold always (new form off)','if (!every && (a2','if (every && false && (a2'),
('L1 no second pass on the whole body','const cut = wholeRings(tries, simple, frameRing, reach, covered, true);','const cut = null as ReturnType<typeof wholeRings>;'),
('L1 no second pass on the parts','return parts ?? stepThree(tries, simple, reach, covered, true);','return third;'),
('L1 the whole body cut before its parts, whatever it keeps','return parts !== null && areaOf(parts.rings) > areaOf(cut.rings) ? parts : cut;','return cut;'),
('L1 the parts before the whole body cut','return parts !== null && areaOf(parts.rings) > areaOf(cut.rings) ? parts : cut;','return parts ?? cut;'),
('L1 the smaller of the two','areaOf(parts.rings) > areaOf(cut.rings)','areaOf(parts.rings) < areaOf(cut.rings)'),
('L2 a shared line read as land',' && !shared(z);',';'),
('L2 flowTo to a body ended elsewhere kept','ended.has(body.flowTo) && into','ended.has(body.flowTo) && body.id === into && into'),
('L1 the loss not named','if (every && covered.length > 0) {','if (every && covered.length < 0) {'),
('L1 the loss with the folds in it','area2(kept) - area2(w)','area2(welded) - area2(w)'),
('L1 the place greatest in x','gone.reduce((m, q) => (q.x < m.x','gone.reduce((m, q) => (q.x > m.x'),
('L1 36 cm','> OVERLAY_REACH_CM * OVERLAY_REACH_CM) continue;\n    // each','> 36 * 36) continue;\n    // each'),
('L1 38 cm','> OVERLAY_REACH_CM * OVERLAY_REACH_CM) continue;\n    // each','> 38 * 38) continue;\n    // each'),
('L1 exclusive','> OVERLAY_REACH_CM * OVERLAY_REACH_CM) continue;\n    // each','>= OVERLAY_REACH_CM * OVERLAY_REACH_CM) continue;\n    // each'),
('L1 the longer edge\'s end read','(a2 <= b2 ? segDist2(a','(a2 > b2 ? segDist2(a'),
('L1 one side alone read','(a2 <= b2 ? segDist2(a, v, b) : segDist2(b, v, a))','segDist2(b, v, a)'),
('L2 no end moved','if (own < 0) return body;','if (own < 1e12) return body;'),
('L2 every mouth cut too','if (!land) return body;','if (!land && length < 0) return body;'),
('L2 ended at the last own point','return { ...upTo(body, course, widths, arcs, k, cut).river','return { ...upTo(body, course, widths, arcs, k, own).river'),
('L2 flowTo as it was','.river, ...next, flowTo: into.body.id }','.river, ...next }'),
('L2 the first earlier body named','flowTo: into.body.id }','flowTo: earlier[0].body.id }'),
('L2 the last earlier body named','flowTo: into.body.id }','flowTo: earlier[earlier.length - 1].body.id }'),
('L2 the first water crossed ends it','const own = lastInside(rings, course, arcs);','let own = 0;\n  while (own < length && !insideRings(rings, pointAtArc(course, arcs, own))) own += 1;\n  while (own < length && insideRings(rings, pointAtArc(course, arcs, own + 1))) own += 1;'),
('L2 99 cm','own + END_GAP_CM, length','own + END_GAP_CM - 1, length'),
('L2 101 cm','own + END_GAP_CM, length','own + END_GAP_CM + 1, length'),
('L2 the arena\'s edge read as land','!insideRings(water, z) && Math.abs(z.x) < reach.x && Math.abs(z.y) < reach.y','!insideRings(water, z)'),
('L2 the course\'s last point not read','!land && s < length + 100','!land && s <= length'),
('L2 a body that ends in its own water read on',' || insideRings(rings, course[course.length - 1])) return body;\n  const arcs = arcLengths(course);\n  const length',') return body;\n  const arcs = arcLengths(course);\n  const length'),
('L2 the later bodies join the old course','earlier[earlier.length - 1] = stands;',''),
('L2 the width of the last vertex kept','widths[k - 1] + (widths[k] - widths[k - 1]) * share','widths[k - 1]'),
('L2 the knots beyond kept','.arc <= cut);\n    river.nextControl','.arc <= Infinity);\n    river.nextControl'),
('L2 the next ordinal counted anew','nextControl: body.nextControl ?? body.controls.length','nextControl: body.controls.length'),
]
T=['hardening-s9','hardening-s6','hardening-s7','mouths','faces']
out=open('mutants-fin3.tsv','a'); done={l.split('\t')[0] for l in open('mutants-fin3.tsv')}
env=dict(os.environ,PLAT_FUZZ_SEED='779804154')
def run(files): return subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1']+files,cwd=W,env=env,capture_output=True,text=True,timeout=300).stdout
try:
    for n,a,b in M:
        if n in done: continue
        assert good.count(a)==1,(n,good.count(a))
        open(F,'w').write(good.replace(a,b)); o=run(['packages/site/test/water/hardening-s9.test.ts']); red=re.findall(r'^\s+× (.*?) \d+ms$',o,re.M); w='s9'
        if not red: o=run(['packages/site/test/water']); red=re.findall(r'^\s+× (.*?) \d+ms$',o,re.M); w='folder'
        ok=bool(re.search(r'Tests ',o)); out.write(f"{n}\t{len(red) if ok else 'NO RUN'}\t{w}\t{(red or ['GREEN'])[0][:150]}\n"); out.flush()
finally: open(F,'w').write(good)
