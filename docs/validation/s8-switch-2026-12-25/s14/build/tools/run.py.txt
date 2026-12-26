"""run.py [id ...]: each mutant alone in the one mirror, its pins run at one worker; <id>.rc and <id>.log here; the file put back and compared."""
import subprocess,sys,os,re,filecmp,shutil
T='/home/user/maps-architecture/plat/'; M='/home/user/maps-scratch/waves/selfcheck-build-M0-b-03-fix-s14/plat/'; O='/home/user/maps-scratch/waves/M0-b-03/s14/mut/'
I='packages/layout/src/infill/'; P=I+'plan/ladder.ts'; A=I+'bentCutFabric.ts'; L=I+'ladder.ts'; N=I+'planner.ts'
t='packages/layout/test/infill/'
long_=[t+'plan/long.test.ts',t+'planner/tau.test.ts']; sw=[t+'plan/sweep.test.ts']; rem=[t+'plan/remnants.test.ts',t+'plan/ladder.test.ts']
X={
# LINE 1
'1-1':('< for <= at the length',N,'box.value.majorCm <= cells.longCm','box.value.majorCm < cells.longCm',long_),
'1-2':('the length read of the box on the grid\'s axes',N,'box.value.majorCm <= cells.longCm','Math.max(...rings[0].map((q) => q.x)) - Math.min(...rings[0].map((q) => q.x)) <= cells.longCm',long_),
'1-3':('the option on under a preset',N,"optionOff(table, 'stop', 'longM', preset) ? Infinity : ",'',long_),
'1-4':('a long face ended as a court, on the plan',P,"if (tooLong) return stopHere('stop', 'block', stop);","if (tooLong) return stopHere('court', 'court', stop);",long_),
'1-5':('the same in the arena\'s ladder',A,"    makeBlock(run, fv, item, 'stop', stop);\n    done('block', 1);\n    return [];\n  }\n  if (run.stopped !== null) {","    makeBlock(run, fv, item, 'court', stop);\n    done('court', 1);\n    return [];\n  }\n  if (run.stopped !== null) {",long_),
'1-6':('its area put in the residue',P,"if (tooLong) return stopHere('stop', 'block', stop);","if (tooLong) { this.residueArea += areaOf(kf.rings[0]); return stopHere('stop', 'block', stop); }",long_),
'1-7':('the slide let run on, on the plan',P,'slideFeet(sides, tooLong ? 1 : ','slideFeet(sides, ',long_),
'1-8':('the slide let run on, in the arena\'s ladder',A,'slideFeet(sides, tooLong ? 1 : ','slideFeet(sides, ',long_),
'1-9':('\'cut\' written for \'long\', on the plan',P,"plan0.minorCm < plan0.stop.tauCm ? 'long' : 'cut'","'cut'",long_),
'1-10':('the same in the arena\'s ladder',A,"tooLong ? 'long' : 'cut'","'cut'",long_),
'1-11':('the rule in the plan alone',A,"const tooLong = plan0.kind !== 'block' && plan0.minorCm < plan0.stop.tauCm;","const tooLong = false;",long_),
'1-12':('the squared ends of the slide tried, on the plan',P,'if (this.halted === null && !tooLong && area >','if (this.halted === null && area >',long_),
'1-13':('the work limit asked before the length, on the plan',P,"    if (tooLong) return stopHere('stop', 'block', stop);\n    if (this.halted !== null) return workCut(this.halted, stop);","    if (this.halted !== null) return workCut(this.halted, stop);\n    if (tooLong) return stopHere('stop', 'block', stop);",long_),
'1-14':('the work limit asked before the length, in the arena\'s ladder',A,"  if (tooLong) {\n    makeBlock","  if (tooLong && run.stopped === null) {\n    makeBlock",long_),
'1-15':('the cell 170 m',"packages/tables/data/cut.json",'"longM": {"value": 160','"longM": {"value": 170',long_+['packages/tables/test/data/tables.test.ts']),
# LINE 2
'2-1':('the working axis for the box\'s long side',P,'const { major } = frame.obb;','const { major } = frame as WorkingFrame;',long_),
'2-2':('the rule on every face',P,'if (tooLong && this.how.across) {','if (this.how.across) {',long_),
'2-3':('45 degrees read against the short side',P,'return 2 * d * d > x * x + y * y;','return 2 * d * d < x * x + y * y;',long_),
'2-4':('45 degrees itself lengthwise',P,'return 2 * d * d > x * x + y * y;','return 2 * d * d >= x * x + y * y;',long_),
'2-5':('the waiting tried in reverse',P,'of waiting) {','of waiting.reverse()) {',long_),
'2-6':('the waiting dropped',P,'of waiting) {','of waiting.slice(0, 0)) {',long_),
'2-7':('the end\'s kind read at the first end alone',P,"cand.ends.some((e) => e.kind === 'kerb')) {\n          waiting","cand.ends[0].kind === 'kerb') {\n          waiting",long_),
'2-8':('at the second end alone',P,"cand.ends.some((e) => e.kind === 'kerb')) {\n          waiting","cand.ends[1].kind === 'kerb') {\n          waiting",long_),
'2-9':('a planned lane that waited not told of',P,"        stands();\n        return children(t);","        return children(t);",long_),
'2-10':('waiting charged as a try',P,"          waiting.push({ cand, attempt, extra, stands });","          this.charge('candidates');\n          waiting.push({ cand, attempt, extra, stands });",long_),
'2-11':('no cut refused as lengthwise',P,"if (lengthwise(cand.kerbPoints[0]","if (false && lengthwise(cand.kerbPoints[0]",long_),
# LINE 3
'3-1':('the shortest run first',L,'.sort((a, b) => b.l - a.l || a.i - b.i)','.sort((a, b) => a.l - b.l || a.i - b.i)',sw),
'3-2':('equal runs in the other order',L,'.sort((a, b) => b.l - a.l || a.i - b.i)','.sort((a, b) => b.l - a.l || b.i - a.i)',sw),
'3-3':('every share on one run before the next run',L,"  for (const share of SWEEP_SHARES) {\n    for (const { r, l } of runs) {","  for (const { r, l } of runs) {\n    for (const share of SWEEP_SHARES) {",sw),
'3-4':('the holes\' runs swept',L,'l: r.ring === 0 ? lineLength(r.points) : 0','l: lineLength(r.points)',sw),
'3-5':('the sweep before the slide',P,"    const area = areaOf(kf.rings[0]);\n","    const area = areaOf(kf.rings[0]);\n    if (this.how.sweep) for (const { place, foot, hit, hitRing } of sweepFeet(sides, this.floor.minWidthCm)) { const cand = straightCandidate(kf, sides.rings, foot, hit, [0, hitRing], cells, newLaneCm, 'c'); if (cand === null) continue; const t = tryCut(cand, 0, { place }); if (t.ok) return children(t); }\n",sw),
'3-6':('the sweep on faces under the bound alone',P,'    if (this.how.sweep) {\n','    if (this.how.sweep && area <= this.substitutionMaxCm2) {\n',sw),
'3-7':('the squared ends left out',P,'of oblique) {','of oblique.slice(0, 0)) {',sw),
'3-8':('a place not counted when it is passed over',L,"      place += 1;\n      const at","      const at",sw),
'3-9':('the first foot taken without its corner asked',L,'      if (!contactClear(sides.rings, at.p, hit.point)) continue;\n','',sw),
'3-10':('a side as long as the floor left out',L,'x.l >= minRunCm','x.l > minRunCm',sw),
'3-11':('the sweep goes on after a halt',P,"sweepFeet(sides, this.floor.minWidthCm)) {\n        if (this.halted !== null) break;","sweepFeet(sides, this.floor.minWidthCm)) {",sw),
'3-12':('the sweep told as a slide',P,"rung({ rung: 'c', outcome: 'refused', why: t.why, place });","rung({ rung: 'c', outcome: 'refused', why: t.why, slide: place });",sw),
'3-13':('the first foot of the sweep taken without the ladder\'s tests',P,"        const t = tryCut(cand, 0, { place });","        const t: Tried = ((): Tried => { const r = tryCut(cand, 0, { place }); if (r.ok) return r; const on = cutLane(this.town, this.parts, view.face, cand.chain, { id: this.mint('way', this.next(item, PLACE.lane)).id, widthCm: newLaneCm, spines: [-1, -1] }); return on.ok && on.value.cut.kind !== 'join' ? { ok: true, children: [on.value.cut.left, on.value.cut.right], slit: false } : r; })();",sw),
# LINE 4
'4-1':('e_lo squared for the floor',P,"(this.how.everyPart ? this.small(part) : areaOf(part[0]) < this.eLo * this.eLo)","(areaOf(part[0]) < this.eLo * this.eLo)",rem),
'4-2':('the box without the circle',P,'return underFloor(part, this.floor.minWidthCm, true);','return underFloor(part, this.floor.minWidthCm, false);',rem),
'4-3':('the floor asked of the part the face is planned on',P,"this.how.everyPart && turn === null && recorded.length > 0 ? free","this.how.everyPart && turn === null ? free",rem),
'4-4':('the floor read on the face\'s own ring',P,"(this.how.everyPart ? this.small(part) :","(this.how.everyPart ? this.small(view.rings1) :",rem),
'4-5':('a part counted before the turns',P,"        turnless.push(part);\n        continue;\n      }\n      rank","        this.under(part);\n        continue;\n      }\n      rank",rem),
'4-6':('the part written as land of the block',P,"    if (this.how.everyPart) {\n      const at","    if (this.how.everyPart && view.kf.rings.length === 0) {\n      const at",rem),
'4-7':('its key that of the face',P,'const index = PLACE.furtherPart + rank;','const index = PLACE.furtherPart + 0 * rank;',rem),
'4-8':('the rank counts the parts under the floor',P,"        turnless.push(part);\n        continue;\n      }\n      rank","        rank += 1;\n        turnless.push(part);\n        continue;\n      }\n      rank",rem),
'4-9':('the halves left out of the faces ended',P,"      if (turn === null) this.ended.push({ face: item.face, block });\n","      if (turn !== null) return;\n      this.ended.push({ face: item.face, block });\n",rem),
'4-10':('the face entered again at a part\'s turn',P,"if (turn === null) this.ended.push({ face: item.face, block });","this.ended.push({ face: item.face, block });",rem),
'4-11':('the crumb\'s land counted as built',P,"      else this.remnant('crumb', areaOf(rings[0]));","      else { this.remnant('crumb', areaOf(rings[0])); this.builtArea += areaOf(rings[0]); }",rem),
'4-12':('an unreadable edge dropped as a crumb',P,"if (this.how.noCrumb && view !== null && (rings","if (this.how.noCrumb && (rings",rem),
'4-13':('\'part\' for \'crumb\'',P,"this.remnant('crumb', areaOf","this.remnant('part', areaOf",rem),
'4-14':('the least block e_lo squared',P,'this.leastCm2 = this.needleArmCm * this.floor.minWidthCm;','this.leastCm2 = this.eLo * this.eLo;',rem),
'4-15':('a block at the least area left out',P,'areaOf(rings[0]) < this.leastCm2','areaOf(rings[0]) <= this.leastCm2',rem),
'4-16':('the parts left in a face without a turn not told',P,"if (recorded.length > 0) for (const x of free) this.under(x);","",rem),
'4-17':('a face\'s halves not searched for a part\'s turn, the taken not left out',P,'const holds = (f: number): boolean => !taken.has(f) && insidePart','const holds = (f: number): boolean => insidePart',rem),
}
def run(k):
    what,f,a,b,tests=X[k]
    if os.path.exists(O+k+'.rc'): return
    s=open(T+f).read()
    if s.count(a)!=1: print(k,'PATTERN',s.count(a)); return
    open(M+f,'w').write(s.replace(a,b))
    e=dict(os.environ,PLAT_FUZZ_RUNS='50')
    r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1',*tests],cwd=M,env=e,capture_output=True,text=True,timeout=900)
    shutil.copyfile(T+f,M+f); assert filecmp.cmp(T+f,M+f,shallow=False)
    out=re.sub(r'\x1b\[[0-9;]*m','',r.stdout+r.stderr); open(O+k+'.log','w').write(out); open(O+k+'.rc','w').write(str(r.returncode))
    reds=[l.strip() for l in out.split('\n') if l.strip().startswith('×')]
    print(k,'RED' if r.returncode else 'SURVIVES','|',what,'|',len(reds),'|',(reds or [''])[0][:150],flush=True)
if __name__=='__main__':
    for k in (sys.argv[1:] or X): run(k)
