# mutants.py: each mutant alone in the lane mirror; the item's test folder, one worker, no bail, 1 000 fuzz runs; restored by copy and compared
import subprocess,shutil,filecmp,json,os
T='/home/user/maps-architecture/plat/'; M='/home/user/maps-scratch/waves/selfcheck-build-M0-e-02-fix-s6/plat/'; O='/home/user/maps-scratch/waves/build-M0-e-02-s6/mut/'
S='packages/site/src/hydro/strategy.ts'; P='packages/site/src/hydro/params.ts'
LINE="    const eased = Math.round(out[v + 1] - 2 * BANK_EASE_SHARE * (arcs[v + 1] - arcs[v]));\n"
IF="    if (eased > out[v]) out[v] = eased;\n"
LOOP="  for (let v = out.length - 2; v >= 0; v -= 1) {\n"+LINE+IF+"  }\n"
EASE="  const out = easeWidths(law, arcs);\n"
HALF="halfWidthCm: widths.map((w) => w * 0.5)"
KEEP="let LAST_LAW: number[] = [];\n/**\n * A width profile eased upstream of its growths"
DOC="/**\n * A width profile eased upstream of its growths"
BODY="widthProfile: Int32Array.from(widths.slice(0, course.length)) as CmArray"
EST="  if (estuary && course.length > 1) {\n"
s=open(T+S).read(); end=s[s.index(EST,s.index(EASE)):s.index("  return out;\n}",s.index(EASE))]
MU=[
 ('M0','the round undone: no easing',S,[(EASE,"  const out = [...law];\n")]),
 ('M1','an eighth of the course taken from the full width',S,[("2 * BANK_EASE_SHARE *","BANK_EASE_SHARE *")]),
 ('M2','the pass run downstream: the lower width lowered',S,[(LOOP,"  for (let v = 1; v < out.length; v += 1) {\n    const eased = Math.round(out[v - 1] + 2 * BANK_EASE_SHARE * (arcs[v] - arcs[v - 1]));\n    if (eased < out[v]) out[v] = eased;\n  }\n")]),
 ('M3','the estuary before the easing',S,[(EASE,"  const out = [...law];\n"),(end+"  return out;\n}",end+"  return easeWidths(out, arcs);\n}")]),
 ('M4','the pass stopped at the first vertex that needs nothing',S,[(IF,"    if (eased <= out[v]) break;\n    out[v] = eased;\n")]),
 ('M4b','the same, past the vertices where the profile is level',S,[(IF,"    if (eased < out[v] - 2 * BANK_EASE_SHARE * (arcs[v + 1] - arcs[v])) break;\n"+IF)]),
 ('M5','the law\'s width of the next vertex read',S,[("Math.round(out[v + 1] - 2","Math.round(widths[v + 1] - 2")]),
 ('M6','a floor in place of the rounding',S,[("const eased = Math.round(","const eased = Math.floor(")]),
 ('M7','the carve handed the law\'s profile, the body the eased one',S,[(DOC,KEEP),(EASE,"  LAST_LAW = law;\n"+EASE),(HALF,"halfWidthCm: LAST_LAW.map((w) => w * 0.5)")]),
 ('M7b','the body handed the law\'s profile, the carve the eased one',S,[(DOC,KEEP.replace('number[] =','number[][] =')),(EASE,"  LAST_LAW.push(law);\n"+EASE),(BODY,"widthProfile: Int32Array.from(LAST_LAW[LAST_LAW.length - plans.length + k]) as CmArray")]),
 ('M8','a tributary left out',S,[(EASE,"  const out = band === params.tributaryBandCm ? [...law] : easeWidths(law, arcs);\n")]),
 ('M9','the river left out',S,[(EASE,"  const out = band === params.tributaryBandCm ? easeWidths(law, arcs) : [...law];\n")]),
 ('M10','a quarter of the course for each bank',P,[("BANK_EASE_SHARE = 0.125","BANK_EASE_SHARE = 0.25")]),
 ('M11','the input written in place',S,[("  const out = [...widths];\n","  const out = widths as number[];\n")]),
 ('M12','the rounding at the end alone',S,[("const eased = Math.round(out[v + 1] - 2 * BANK_EASE_SHARE * (arcs[v + 1] - arcs[v]));","const eased = out[v + 1] - 2 * BANK_EASE_SHARE * (arcs[v + 1] - arcs[v]);"),("    if (eased > out[v]) out[v] = eased;\n  }\n  return out;","    if (eased > out[v]) out[v] = eased;\n  }\n  return out.map((w) => Math.round(w));")]),
]
def run(n):
    e=dict(os.environ,PLAT_FUZZ_RUNS='1000',PLAT_FUZZ_SEED='1223202601')
    r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--reporter=default','--reporter=json',f'--outputFile.json={O}{n}.json','packages/site/test/hydro'],cwd=M,env=e,stdout=open(O+n+'.log','w'),stderr=subprocess.STDOUT)
    open(O+n+'.rc','w').write(str(r.returncode))
if not os.path.exists(O+'clean.rc'): run('clean')
for n,w,f,ed in MU:
    if os.path.exists(O+n+'.rc'): continue
    t=open(T+f).read()
    for a,b in ed:
        assert t.count(a)==1,(n,a,t.count(a)); t=t.replace(a,b)
    open(M+f,'w').write(t); run(n); shutil.copy2(T+f,M+f); assert filecmp.cmp(T+f,M+f,shallow=False)
open(O+'done','w').close()
