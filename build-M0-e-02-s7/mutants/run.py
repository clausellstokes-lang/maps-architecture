import subprocess, shutil, json, os, sys, filecmp
SRC='/home/user/maps-architecture/plat/packages/site/src/hydro/'; M='/home/user/maps-scratch/waves/selfcheck-build-M0-e-02-fix-s7/plat/'; DST=M+'packages/site/src/hydro/'; OUT='/home/user/maps-scratch/waves/build-M0-e-02-s7/mutants/'
S,T,E,P='strategy.ts','trace.ts','ease.ts','params.ts'
MUT={
'control':[],
'1a threshold 60':[(P,'BANK_POINT_COS = 0;','BANK_POINT_COS = 0.5;')],
'1b no easing':[(S,'return easeBends(course, widths, sees, fits).course;','return fits(course) ? course : easeBends(course, widths, sees, fits).course;')],
'1c no fade':[(E,'return 0.5 * t * t * t * (3 - 2 * t);','return t > 2 ? 0 : 0.5;')],
'1d filledCm shared':[(S,'filledCm: field.filledCm.slice(), ','')],
'1e flowDir shared':[(S,'flowDir: field.flowDir.slice(), ','')],
'1e2 flatRank shared':[(S,'flatRank: field.flatRank.slice(), ','')],
'1e3 flowAccum shared':[(S,', flowAccum: field.flowAccum.slice() };',' };')],
'1f cap check out':[(S,' && planCarve(terrain, c, params.carveMaxCm).firstExceed < 0 && centreDist2(c)',' && centreDist2(c)')],
'1g touch check out':[(S,'firstSelfTouch(c, params.riverBandCm[0]) === null && planCarve','planCarve')],
'1h core check out':[(S,' && centreDist2(c) <= coreR * coreR;',' && (coreR >= 0 || centreDist2(c) >= 0);')],
'1i off the map read':[(E,'if (slight || !sees(p[i])) {','if (slight) {')],
'1j trace keeps its course':[(S,'          main.trace = { ...main.trace, course: eased, plan: planCarve(terrain, eased, params.carveMaxCm) };\n','')],
'1k widths of the stretch lost':[(E,'put(q, Math.round(2 * half[k]));','put(q, Math.round(2 * half[0]));')],
'2a off-map vertices skipped':[(S,'if (ahead > WIDEN_EASED * out[v]) out','if (ahead > WIDEN_EASED * out[v] && sees(v)) out')],
'2b limit after the estuary':[(S,'const out = limitGrowth(easeWidths(law, arcs), arcs, (v) => sees(course[v]));','const out = easeWidths(law, arcs);'),(S,'''      out[v] = Math.round(out[v] * (1 + (ESTUARY_FACTOR - 1) * share));
    }
  }
  return out;''','''      out[v] = Math.round(out[v] * (1 + (ESTUARY_FACTOR - 1) * share));
    }
  }
  return limitGrowth(out, arcs, (v) => sees(course[v]));''')],
'2c raise reads the unraised':[(S,'let ahead = out[j];\n      if (j + 1 < out.length) ahead += (out[j + 1] - out[j])','let ahead = widths[j];\n      if (j + 1 < out.length) ahead += (widths[j + 1] - widths[j])')],
'2d one constant 1.5':[(P,'WIDEN_EASED = 1.3;','WIDEN_EASED = 1.5;')],
'2e no limit':[(S,'if (!acts) return widths;','if (!acts || widths.length > 0) return widths;')],
'2f rounded, not up':[(S,'Math.ceil(lengthQuotient(ahead * 10','Math.round(lengthQuotient(ahead * 10')],
'2g eased always to 1.3':[(P,'WIDEN_MAX = 1.5;','WIDEN_MAX = 1.3;')],
'3a the bed left out':[(T,'failed.push(plan.firstExceed, bed);','failed.push(plan.firstExceed);')],
'3b the whole line goes down':[(T,'for (let q = Math.max(0, at - LOOSE_REACH); q <= Math.min(n - 1, at + LOOSE_REACH); q += 1) {','for (let q = at - at; q < n; q += 1) {')],
'3c fallback refused':[(T,"  const knots: Knot[] = [{ ordinal: 0, at: { x: inlet.at.x, y: inlet.at.y }, base: { x: inlet.at.x, y: inlet.at.y }, offsetCm: 0 }];\n  for (let q = 1; q < centres","  if (centres.length > 0) return last;\n  const knots: Knot[] = [{ ordinal: 0, at: { x: inlet.at.x, y: inlet.at.y }, base: { x: inlet.at.x, y: inlet.at.y }, offsetCm: 0 }];\n  for (let q = 1; q < centres")],
'3d fresh numbers':[(T,'endAt, draws.again(), opts, tries)','endAt, draws, opts, tries)')],
'3e no loose course':[(T,'if (loose !== null) return','if (loose !== null && loose.knots.length < 0) return')],
'3f the bound ignored':[(T,'redrawn <= tries;','redrawn <= tries + LOOSE_TRIES;')],
'3g no least length':[(T,'if (seenLength(centres, opts.sees) >= LOOSE_SEEN_CM) {','if (seenLength(centres, opts.sees) >= 0) {')],
'3h one stretch of a touch':[(T,'failed.push(touch.i, touch.j);','failed.push(touch.j);')],
'3h2 the other stretch of a touch':[(T,'failed.push(touch.i, touch.j);','failed.push(touch.i);')],
'1l a zero with a sign':[(E,'out.course.push({ x: x === 0 ? 0 : x, y: y === 0 ? 0 : y });','out.course.push({ x, y });')],
'3i the reach nought':[(P,'LOOSE_REACH = 3;','LOOSE_REACH = 0;')],
}
only=sys.argv[1:]
for name,subs in MUT.items():
    tag=name.split()[0]
    if only and tag not in only: continue
    if os.path.exists(OUT+tag+'.json'): continue
    for f in {s[0] for s in subs}|{S,T,E,P}: shutil.copy2(SRC+f,DST+f); assert filecmp.cmp(SRC+f,DST+f,False)
    for f,a,b in subs:
        s=open(DST+f).read(); assert s.count(a)==1,(name,s.count(a)); open(DST+f,'w').write(s.replace(a,b))
    env=dict(os.environ,PLAT_FUZZ_SEED='1300')
    files=['ease']
    subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=3']+[f'packages/site/test/hydro/{x}.test.ts' for x in files]+['--reporter=json','--outputFile='+OUT+tag+'.json','-t','^(?!.*(the receipt in order|switch changes only|a river from the highest edge on both)).*$'],cwd=M,env=env,stdout=open(OUT+tag+'.log','w'),stderr=subprocess.STDOUT)
    r=json.load(open(OUT+tag+'.json'))
    red=[(os.path.basename(t['name']),a['title'][:90],a['failureMessages'][0][:80].replace('\n',' ')) for t in r['testResults'] for a in t['assertionResults'] if a['status']=='failed']
    with open(OUT+'table.txt','a') as o:
        o.write(f"{name}: {len(red)} red, {r['numPassedTests']} passed\n"+''.join(f'    {x}\n' for x in red))
for f in (S,T,E,P): shutil.copy2(SRC+f,DST+f); assert filecmp.cmp(SRC+f,DST+f,False)
open(OUT+'done','w').write('x')
