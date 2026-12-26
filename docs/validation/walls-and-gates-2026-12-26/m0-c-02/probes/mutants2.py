import subprocess,shutil,os
W='/home/user/maps-scratch/waves/trial';T='/home/user/maps-scratch/trial-wt/plat/packages/layout/src/enceinte';D=W+'/../trial-trees/dev/plat';E=D+'/packages/layout/src/enceinte/'
def lay():
    for f in os.listdir(T): shutil.copy(T+'/'+f,E+f)
M=[('none',None,None,None,'13'),
('7 ha made 0.7','water.ts','const FAR_LAND_CM2 = 7e8;','const FAR_LAND_CM2 = 7e7;','1'),
('depth not asked','water.ts',' && deep >= FAR_DEEP_CM','','1'),
('the tenth left out','water.ts',' || cm2 >= FAR_SHARE * whole','','1'),
('older wall not asked','course.ts','return !bank.some((p, i) => i + 1 < bank.length && near(p, bank[i + 1]));','return near !== null;','1'),
("the river's width not granted",'course.ts','overCm + APART_SLACK_CM','APART_SLACK_CM','1'),
('a point jumps the river','course.ts',' && !(g.fewer > 0 && wet.over(corners[q].entry, p))','','1'),
('the bank not in shores','water.ts','shores: [...made.shores, [...piece.bank]]','shores: made.shores','1'),
('all or nothing','course.ts','for (const g of kept.reverse()) {','for (const g of kept.reverse().slice(0, 1)) {','1'),
('the largest first','water.ts','p.cm2 - q.cm2','q.cm2 - p.cm2','1'),
('a touch taken','course.ts','if (best !== null && touchesAt(','if (best !== null && best.p === null && touchesAt(','2'),
('touch depth 0','course.ts','const TOUCH_DEEP_CM = OWN_CROSSING_CM;','const TOUCH_DEEP_CM = 0;','2'),
('only 0.5','course.ts','[0.5, 0.67]','[0.5]','3'),('only 0.67','course.ts','[0.5, 0.67]','[0.67]','3'),('0.67 first','course.ts','[0.5, 0.67]','[0.67, 0.5]','3'),
('angle not asked','course.ts','(180 - turn) * 100 < angle || ','','3'),('end not asked','course.ts',' || Math.min(dist(street[0], g), dist(street[street.length - 1], g)) < GATE_ROOM_CM','','3'),('passing not asked','course.ts','return streetCrossings(street, line).some((p) => dist(p, g) <= OWN_CROSSING_CM);','return true;','3'),
('second laying whatever',"course.ts","if (!('why' in again) && gatesHold(input, again)) return again;","if (!('why' in again)) return again;",'3'),('always closer','course.ts',"if (!('why' in course) && gatesHold(input, course)) return course;\n  if (input.gateAngle","if (input.gateAngle",'3'),
('frame asked','strips.ts','const border = opts.frame === undefined ? null : borderRing(k, key);','const border: XY[] | null = null as XY[] | null;','4'),('no rounding granted','strips.ts','const BORDER_TOL_CM = 1;','const BORDER_TOL_CM = 0;','4'),
('no spare','course.ts','const CUT_SPARE_CM = 25;','const CUT_SPARE_CM = 0;','6'),('spare on both','course.ts','const tooNear = nearnessOf(input.apart ?? [], input.bandCm, edge);','const tooNear = nearnessOf(input.apart ?? [], input.bandCm, edge, APART_SLACK_CM, CUT_SPARE_CM);','6')]
shutil.copy(W+'/pins2.mts',D+'/bench/fr/pins.mts'); shutil.copy('/home/user/maps-scratch/trial-wt/plat/bench/fr/lib.mts',D+'/bench/fr/lib.mts')
out=open(W+'/mutants2.txt','a'); done={l.split(' | ')[0] for l in open(W+'/mutants2.txt')}
for n,f,a,b,o in [q for q in M if q[0] in ('none','7 ha made 0.7','depth not asked','all or nothing','the largest first','only 0.5','passing not asked','second laying whatever')]:
    if n in done: continue
    lay()
    if f:
        x=open(E+f).read(); assert x.count(a)==1,(n,x.count(a)); open(E+f,'w').write(x.replace(a,b))
    r=subprocess.run(['node','--conditions=plat-source','--import','tsx','fr/pins.mts',o],cwd=D+'/bench',capture_output=True,text=True,env={**os.environ,'PATH':'/opt/node24/bin:'+os.environ['PATH']}); out.write(f"{n} | {(r.stdout.strip().splitlines() or [r.stderr[-200:]])[-1]}\n"); out.flush()
lay()
