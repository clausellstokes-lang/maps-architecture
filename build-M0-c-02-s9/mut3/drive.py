import subprocess, os, sys, json, re, shutil
T='/home/user/maps-architecture/plat'; M='/home/user/maps-scratch/waves/selfcheck-build-M0-c-02-fix-s9/plat'; D='/home/user/maps-scratch/waves/build-M0-c-02-s9/mut3'
F='packages/layout/src/enceinte/course.ts'; TF='packages/layout/test/enceinte/course.test.ts'
src=open(f'{T}/{F}').read()
BI='''export function heightAt(t: HeightGrid): (p: XY) => number { const at = (c: number, r: number): number => t.heightCm[Math.max(0, Math.min(t.rows - 1, r)) * t.cols + Math.max(0, Math.min(t.cols - 1, c))]; return (p) => { const x = (p.x - t.originX) / t.cellCm - 0.5, y = (p.y - t.originY) / t.cellCm - 0.5; const c = Math.floor(x), r = Math.floor(y), u = x - c, v = y - r; return ((at(c, r) * (1 - u) + at(c + 1, r) * u) * (1 - v) + (at(c, r + 1) * (1 - u) + at(c + 1, r + 1) * u) * v) / 100; }; }
function heightAtOld('''
MUT={
 'B01':('the border no law',[("const framed = (p: XY): boolean => frame === undefined || (inside(frame.ring, p) && distToRing(p, frame.ring) >= frame.clearanceCm);","const framed = (_p: XY): boolean => frame === undefined || frame.clearanceCm >= 0;")],'P14: every'),
 'B02':("the gate's slide left out",[("if (best !== null && far <= GATE_REACH_BANDS * bandCm && g.within(best, limit)) return lat(best);","if (best !== null) return old;")],'P3'),
 'B03':("the crossing's slide left out",[("const slides = input.crossingSlideCm > 0 ? g.found.map((c) => slideCrossing(g, c)) : g.found;","const slides: readonly (WaterCrossing | null)[] = g.found; void slideCrossing;")],'P4'),
 'B04':('the gate kept as a corner of the shape',[("const isGate = (i: number): boolean => slots[i].anchor?.kind === 'gate';","const isGate = (_i: number): boolean => false;"),("      const c = crossings[anchor.index];\n      return { free: false,","      const c = anchor.kind === 'gate' ? { entry: streets[anchor.index].at, exit: streets[anchor.index].at } : crossings[anchor.index];\n      return { free: false,"),("if (best !== null && far <= GATE_REACH_BANDS * bandCm && g.within(best, limit)) return lat(best);","if (best !== null || far > 0) return old;")],'P3'),
 'B05':('the point between gate and crossing kept',[("    if (a.kind !== b.kind && gap <= besideGate + GATE_BANK_CM) return;\n","    if (a.kind !== b.kind && gap <= besideGate + GATE_BANK_CM) {\n      slots.push({ s: a.s1 + gap * 0.5 });\n      return;\n    }\n")],'P5'),
 'B06':('no Newton step',[("const NEWTON_STEPS = 60;","const NEWTON_STEPS = 0;")],'P6: (flat|relief-60-1-|relief-60-42)'),
 'B07':('the whole cost counting the turns three times',[("c += departure(x[q]) + sideCost(q) + bend(q);","c += departure(x[q]) + sideCost(q) + 3 * bend(q);")],'P6: (river-9|relief-60-5-|relief-60-156|relief-60-coarse-242)'),
 'B08':('heights between four cells',[("export function heightAt(",BI)],'P13'),
 'B09':("the height's gain without its cap",[("(gain > 0 ? (gain * heightCapM) / (heightCapM + gain) : gain)","(gain + 0 * heightCapM)")],'P2'),
 'B10':('the second laying without slide left out',[("const UNSLID_ONE_BY_ONE = 4;","const UNSLID_ONE_BY_ONE = 0;"),("laid.nearest !== undefined && unslid.length < g.found.length)","laid.nearest !== undefined && unslid.length < 0)")],'P7.*relief-60-42'),
 'B11':("the turn's price left out",[("return turnWeight * ((t / 30) * (t / 30) + over * over);","return 0 * turnWeight * over;")],'P2'),
 'B12':("the gates in the edge's order",[("const sorted = run.map((p, i) => ({ p, i })).sort((a, b) => dist(a.p.at, from) - dist(b.p.at, from) || a.i - b.i);","const sorted = run.map((p, i) => ({ p, i })); void from;")],'P11'),
 'B13':('the last reading left out',[("if (t <= OUTWARD_DEG) return;","if (t <= 1000 * OUTWARD_DEG) return;")],'P12'),
 'B14':('a long side left',[("const LONG_SIDE = 1.1;","const LONG_SIDE = 1e9;")],'P6: (relief-3000-7|river-9)'),
 'B15':("the slide's steps not held lawful",[("if (price < best - 1e-6 && lawful(u + du, v + dv)) {","if (price < best - 1e-6 && slid(u + du, s0) <= most && slid(v + dv, s1) <= most) {")],'P6: relief-60-(1-|coarse-242)'),
 'B16':('the dry straight beyond a slid end not asked',[("const dryBefore = !water.over(c.entry, before);","const dryBefore = water.over(c.entry, before) && false;"),("const dryAfter = !water.over(c.exit, after);","const dryAfter = water.over(c.exit, after) && false;")],'P6: relief-60-156'),
 'B17':("a side halved at the edge's farthest vertex",[("      const s = a.s + gap * 0.5;\n      return [a, { at: lat(loop.at(s)), s, gate: false }];","      let far = 4, s = a.s + gap * 0.5, p: XY = loop.at(s);\n      g.crossed.forEach((v, j) => { const d = roundOf(loop.along[j] - a.s, length); if (d <= 1 || d >= gap - 1) return; const e = footOn(v, a.at, b.at).d2; if (e <= far) return; far = e; s = a.s + d; p = v; });\n      return [a, { at: lat(p), s, gate: false }];")],'P6: relief-60-coarse-242'),
 'B18':('the 50 cm of clearance left out',[("if (wet.over(a, b) || besideWet(a, b)) c += BREACH_COST;","void besideWet; if (wet.over(a, b)) c += BREACH_COST;")],'P7.*relief-60-42|half a metre clear'),
 'B19':('the slide given up only at all crossings at once',[("const UNSLID_ONE_BY_ONE = 4;","const UNSLID_ONE_BY_ONE = 0;")],'P7.*relief-60-coarse-197'),
 'B20':('the points beside a gate at 70 m',[("const GATE_SPACING = 1.1;","const GATE_SPACING = 1;")],'P7.*relief-60-42'),
 'B21':('a missed gate centred on its old place',[("        far = d;\n        centres[index] = p;","        far = d;\n        void p;")],'P15|P7.*relief-3000-8'),
 'B22':('80 m in place of 120',[("const GATE_REACH_BANDS = 3;","const GATE_REACH_BANDS = 2;")],'P15|P7.*relief-3000-8'),
 'B23':("the shore's corner not taken",[("const SHORE_CORNER_CM = 50;","const SHORE_CORNER_CM = 0;")],'P7'),
 # this seat's own
 'O01':("a slide's ends alone in the band",[("const kept = (a: XY, b: XY): boolean => g.inBand(a, b) &&","const kept = (a: XY, b: XY): boolean => g.within(a, g.limit) && g.within(b, g.limit) &&")],'wide river'),
 'O02':('the band unread on the finished line',[("  if (out.some((a, i) => !g.inBand(a, after(i)))) return no('out of the band', steps);\n","")],'P10'),
 'O03':('a core cut through let pass',[("if (out.some((a, i) => cutsCore(a, after(i))) || core","if (core")],'over the core'),
 'O04':('a core left outside let pass',[(" || core.some((c) => c.length > 0 && !inside(out, c[0])))",")")],'over the core'),
 'O05':('the self-touch unread',[("  if (selfTouches(out)) return no('touches itself', steps);\n","  void selfTouches;\n")],'P10'),
 'O06':('the winding unread',[("  if (area2(out) <= 0) return no('turned inside out', steps);\n","")],'P10'),
 'O07':('water unread on the finished line',[("  if (over >= 0) {","  if (over >= 1e9) {")],'over water'),
 'O08':('a pair of corners read twice in a ring of four',[(" || (d === 2 && n === 4 && r < q)","")],'ring of four'),
 'O09':('no side halved',[("const HALVING_ROUNDS = 10;","const HALVING_ROUNDS = 0;")],'P6: relief-60-coarse-242'),
 'O10':('a crossing no pair clears not told',[("const held: CourseHeld[] = unslid.map((index) => ({ at: 'water', index, why: 'unslid' }));","const held: CourseHeld[] = []; void unslid;")],'no pair of ends'),
 'O11':('a crossing unslid for a wet side told',[("(slides[i] ?? c))), unheld, at)","(slides[i] ?? c))), [...new Set([...unheld, ...unslid])], at)")],'P7.*relief-60-42'),
 'O12':('a clockwise edge reversed whole',[("[open[0], ...open.slice(1).reverse()]","[...open].reverse()")],'P8'),
 'O13':('a point beside a gate inward as any other',[("const BESIDE_GATE_CM = 1500;","const BESIDE_GATE_CM = 3800;")],'P1b'),
 'O14':('one pass',[("for (const pass of [0, 1]) {","for (const pass of [0]) {")],'P7.*flat'),
 'O15':('a gate however far from its place',[("far <= GATE_REACH_BANDS * bandCm && g.within","g.within")],'more than 120 m'),
 'O16':('a gate beyond the band',[("far <= GATE_REACH_BANDS * bandCm && g.within(best, limit)","far <= GATE_REACH_BANDS * bandCm")],'beyond the band'),
 'O17':('no push at a crossing',[("const PUSH_STEPS = 60;","const PUSH_STEPS = 0;")],'drawn inward'),
 'O18':('a gate however near water',[("const GATE_CLEAR_CM = 54;","const GATE_CLEAR_CM = 0;")],'54 cm'),
 'O19':('no departure price',[("departureWeight * (o * bandInverse) * (o * bandInverse)","0 * departureWeight * o")],'P1|P2'),
 'O20':('a side that misses its street unpriced',[("let c = crossingsOf(a, b) === corners[q].gates ? 0 : BREACH_COST;","let c = 0 * crossingsOf(a, b) * corners[q].gates;")],'just outside'),
 'O21':('a street in a crossing let through',[("return no('a street in a crossing');","continue;")],'P10'),
 'O22':("the grid's pair not brought down",[("const SLIDE_ROUNDS = 40;","const SLIDE_ROUNDS = 0;")],'P6: relief-60-(156|coarse-242)'),
 'O23':('the slid ends free of the frame',[("const framedEntry = g.framed(c.entry);","const framedEntry = g.framed(c.entry) && false;"),("const framedExit = g.framed(c.exit);","const framedExit = g.framed(c.exit) && false;")],'keeps the clearance too'),
 'O24':("a crossing's place on the edge where its slid ends lie",[("const anchors: Anchor[] = g.found.map((c, index) => {","const anchors: Anchor[] = crossings.map((c, index) => {")],'P6: relief-60-(1-|42)'),
 'O25':('a gate left in place and turning told twice',[("if (told < 0) held.push","if (told < 1e9) held.push")],'more than 120 m'),
 'O26':('one start alone',[("const SLIDE_STARTS = 6;","const SLIDE_STARTS = 1;")],'takes the next'),
 'O27':('the second pass kept however long its list',[("if (best === null || laid.course.held.length <= best.held.length) best = laid.course;","best = laid.course;")],'second laying is not kept'),
 'O28':("the normals and places read on the edge as it came",[("loop: loopOf(made.ring)","loop: loopOf(edge)")],'P6: (relief-60-1-|relief-60-156|relief-60-coarse-242)|P7'),
}
ids=sys.argv[1:] or list(MUT)
for i in ids:
    if os.path.exists(f'{D}/{i}.rc'): continue
    what,reps,filt=MUT[i]
    s=src
    for a,b in reps:
        if s.count(a)!=1: print(i,'PATTERN',s.count(a),a[:80]); s=None; break
        s=s.replace(a,b)
    if s is None: open(f'{D}/{i}.rc','w').write('pattern'); continue
    shutil.copy2(f'{T}/{TF}',f'{M}/{TF}')
    open(f'{M}/{F}','w').write(s)
    r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1',TF,'-t',filt],cwd=M,capture_output=True,text=True)
    out=re.sub(r'\x1b\[[0-9;]*m','',r.stdout+r.stderr); open(f'{D}/{i}.log','w').write(out)
    shutil.copy2(f'{T}/{F}',f'{M}/{F}')
    assert subprocess.run(['cmp','-s',f'{T}/{F}',f'{M}/{F}']).returncode==0
    red=[l.strip()[:150] for l in out.split('\n') if l.strip().startswith('×')]
    t=re.search(r'Tests .*',out)
    open(f'{D}/{i}.rc','w').write(str(r.returncode))
    open(f'{D}/table.txt','a').write(f"{i} {'RED' if r.returncode else 'GREEN'} {what} [-t {filt}] {t.group(0) if t else 'NO RUN'}\n"+''.join('      '+x+'\n' for x in red)+''.join('      '+l.strip()[:200]+'\n' for l in out.split('\n') if 'AssertionError' in l))
open(f'{D}/done','w').write('')
