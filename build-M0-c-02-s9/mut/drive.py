import subprocess, os, sys, json, re, shutil
T='/home/user/maps-architecture/plat'; M='/home/user/maps-scratch/waves/selfcheck-build-M0-c-02-fix-s9/plat'; D='/home/user/maps-scratch/waves/build-M0-c-02-s9/mut'
F='packages/layout/src/enceinte/course.ts'; TF='packages/layout/test/enceinte/course.test.ts'
src=open(f'{T}/{F}').read()
BI='''export function heightAt(t: HeightGrid): (p: XY) => number { const at = (c: number, r: number): number => t.heightCm[Math.max(0, Math.min(t.rows - 1, r)) * t.cols + Math.max(0, Math.min(t.cols - 1, c))]; return (p) => { const x = (p.x - t.originX) / t.cellCm - 0.5, y = (p.y - t.originY) / t.cellCm - 0.5; const c = Math.floor(x), r = Math.floor(y), u = x - c, v = y - r; return ((at(c, r) * (1 - u) + at(c + 1, r) * u) * (1 - v) + (at(c, r + 1) * (1 - u) + at(c + 1, r + 1) * u) * v) / 100; }; }
function heightAtOld('''
MUT={
 # the brief's thirteen: id -> (what, [(old,new)], -t filter)
 'B01':('the gate\'s slide left out',[("if (best !== null && far <= 2 * bandCm && g.within(best, limit)) return lat(best);","if (best !== null) return old;")],'P3'),
 'B02':('the crossing\'s slide left out',[("const slides = slide ? g.found.map((c) => slideCrossing(g, c)) : g.found;","const slides: readonly (WaterCrossing | null)[] = g.found;")],'P4'),
 'B03':('the gate kept as a corner of the shape',[("const isGate = (i: number): boolean => slots[i].anchor?.kind === 'gate';","const isGate = (_i: number): boolean => false;"),("      const c = crossings[anchor.index];\n      return { free: false,","      const c = anchor.kind === 'gate' ? { entry: streets[anchor.index].at, exit: streets[anchor.index].at } : crossings[anchor.index];\n      return { free: false,"),("if (best !== null && far <= 2 * bandCm && g.within(best, limit)) return lat(best);","if (best !== null || far > 0) return old;")],'P3'),
 'B04':('the point between gate and crossing kept',[("if (gap <= spacing) return;","if (gap <= 0) return;")],'P5'),
 'B05':('no Newton step',[("const NEWTON_STEPS = 60;","const NEWTON_STEPS = 0;")],'P6'),
 'B06':('the whole cost counting the turns three times',[("c += departure(x[q]) + sideCost(q) + bend(q);","c += departure(x[q]) + sideCost(q) + 3 * bend(q);")],'P6'),
 'B07':('heights between four cells',[("export function heightAt(",BI)],'P13'),
 'B08':('the height\'s gain without its cap',[("(gain > 0 ? (gain * heightCapM) / (heightCapM + gain) : gain)","(gain + 0 * heightCapM)")],'P2'),
 'B09':('the second laying without slide left out',[("laid.why === 'over water') {","laid.why === 'over water' && pass > 9) {")],'P7'),
 'B10':('the turn\'s price left out',[("return turnWeight * ((t / 30) * (t / 30) + over * over);","return 0 * turnWeight * over;")],'P2'),
 'B11':('the gates in the edge\'s order',[("  line = inSideOrder(line);\n","  void inSideOrder;\n")],'P11'),
 'B12':('the last reading left out',[("if (t > OUTWARD_DEG) held.push","if (t > 1000 * OUTWARD_DEG) held.push")],'P12'),
 'B13':('a long side left',[("const LONG_SIDE = 1.1;","const LONG_SIDE = 1e9;")],'P6'),
 # this seat's own
 'O01':('a slide\'s ends alone in the band',[("g.inBand(a, b) && chordInWater(w, a, b)","g.within(a, g.limit) && g.within(b, g.limit) && chordInWater(w, a, b)"),("if (s.clear && g.inBand(s.entry, s.exit)) return","if (s.clear) return")],'wide river'),
 'O02':('the band unread on the finished line',[("  if (each((a, b) => !g.inBand(a, b))) return no('out of the band', steps);\n","")],'P10'),
 'O03':('the core unread on the finished line',[("  if (each(cutsCore)) return no('over the core', steps);\n","")],'P10'),
 'O04':('the self-touch unread',[("  if (selfTouches(out)) return no('touches itself', steps);\n","  void selfTouches;\n")],'P10'),
 'O05':('the winding unread',[("  if (area2(out) <= 0) return no('turned inside out', steps);\n","")],'P10'),
 'O06':('a pair of corners read twice in a ring of four',[(" || (d === 2 && n === 4 && r < q)","")],'ring of four'),
 'O07':('two gates at one place leave no stretch between them',[("const next = i + 1 === anchors.length ? anchors[0].s0 + length : anchors[i + 1].s0;","const next = anchors[(i + 1) % anchors.length].s0 + (anchors.length === 1 || anchors[(i + 1) % anchors.length].s0 < a.s0 ? length : 0);")],'gates at one place'),
 'O08':('no side halved',[("const HALVING_ROUNDS = 10;","const HALVING_ROUNDS = 0;")],'pond across'),
 'O09':('an unslid crossing not told',[("const held: CourseHeld[] = unslid.map((index) => ({ at: 'water', index, why: 'unslid' }));","const held: CourseHeld[] = []; void unslid;")],'P7|no pair of ends'),
 'O10':('a clockwise edge reversed whole',[("[open[0], ...open.slice(1).reverse()]","[...open].reverse()")],'P8'),
 'O11':('a point beside a gate inward as any other',[("const BESIDE_GATE_CM = 1500;","const BESIDE_GATE_CM = 3800;")],'P1b'),
 'O12':('one pass',[("for (const pass of [0, 1]) {","for (const pass of [0]) {")],'P9'),
 'O13':('a gate however far from its place',[("far <= 2 * bandCm && ","")],'more than 80 m'),
 'O14':('no push at a crossing',[("const PUSH_STEPS = 60;","const PUSH_STEPS = 0;")],'drawn inward'),
 'O15':('a gate however near water',[("const GATE_CLEAR_CM = 54;","const GATE_CLEAR_CM = 0;")],'54 cm'),
 'O16':('no departure price',[("departureWeight * (o * bandInverse) * (o * bandInverse)","0 * departureWeight * o")],'P1|P2'),
 'O17':('a side that misses its street unpriced',[("let c = crossingsOf(a, b) === corners[q].gates ? 0 : BREACH_COST;","let c = 0 * crossingsOf(a, b) * corners[q].gates;")],'just outside'),
 'O18':('a street in a crossing let through',[("return no('a street in a crossing');","continue;")],'P10'),
 'O19':('the grid\'s pair not refined',[("const SLIDE_ROUNDS = 20;","const SLIDE_ROUNDS = 0;")],'P6'),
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
