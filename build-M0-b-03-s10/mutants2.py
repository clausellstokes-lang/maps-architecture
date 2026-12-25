import subprocess,sys,os,shutil
M='/home/user/maps-scratch/waves/selfcheck-build-M0-b-03-fix-s10/plat'
T='/home/user/maps-architecture/plat'
F='packages/layout/src/infill/plan/town.ts'
S='/home/user/maps-scratch/waves/build-M0-b-03-s10/mut2'
os.makedirs(S,exist_ok=True)
MUT={
'M1a shore counts at an end':("r.level !== 1 || r.ordinal !== 0 || (r.role","r.ordinal !== 0 || (r.role"),
'M1b shore is a line':("if (r.role === 'way' && r.ordinal === 0 && (r.level === 1 || widths.has(r.entity)))","if ((r.role === 'way' || r.role === 'shore') && r.ordinal === 0)"),
'M2a neighbour portal missed':("portals: s.portals.flatMap(portalOf)","portals: s.portals.filter((q) => q.by === district).flatMap(portalOf)"),
'M2b portal round the end missed':("        across += 1;\n","        portals.pop();\n"),
'M2c far lines not read':(".filter((id) => !touching.includes(id));",".filter((id) => !touching.includes(id) && id === '');"),
'M3 undo leaves the arm':("    else if (end.junction.given === null) end.junction.arms.pop();\n",""),
'M4 first seam always':("(mine.find((s) => farSides(town.seams[s], town.district).some((d) => beyond.includes(d))) ?? mine[0])","mine[0]"),
'M5 made vertex no far side':(": net.out[vertex].flatMap((h) => town.ownerOf.get(net.far[h]) ?? [])",": []"),
'M6 undo leaves the runs':("  for (const w of lane.was.slice().reverse()) town.lines[w.line].runs = w.runs;\n",""),
'M7 closed run keeps its start':("if (!r.closed || before(q, points[0]) > 0)","if (r !== null)"),
'M8 split end as it is now':("    end.set(pair, t);\n",""),
'M9 undo leaves the portal':("    if (end.portal !== null) town.seams[end.portal.seam].portals.pop();\n",""),
'M10 a way ending there ignored':(" && ![...count].some(([k, n]) => n < 2 && k.startsWith('way:'))",""),
'M11 lane line in the cut direction':("  if (before(own[0], own[own.length - 1]) > 0) own.reverse();\n",""),
'M12 given junction gains an arm':("else if (junction.given === null) junction.arms.push(line);","else junction.arms.push(line);"),
'M13 planned spine not first':("spine < 0 ? others : [spine, ...others]","spine < 0 ? others : [...others, spine]"),
'M14 level-0 way without a width a line':("(r.level === 1 || widths.has(r.entity))","r.level <= 1"),
}
only=sys.argv[2:] 
suite=sys.argv[1]
cmd={'layout':['packages/layout/test/infill/plan'],'towns':['bench/test/plan-first/town-integrated.test.ts','-t','seed (1|2|3|4)$'],'river':['bench/test/plan-first/town-integrated-river.test.ts']}[suite]
for name,(a,b) in MUT.items():
    k=name.split()[0]
    if only and k not in only: continue
    rc=f'{S}/{k}.{suite}.rc'
    if os.path.exists(rc): continue
    shutil.copy2(f'{T}/{F}',f'{M}/{F}')
    s=open(f'{M}/{F}').read(); assert s.count(a)==1,(name,s.count(a))
    open(f'{M}/{F}','w').write(s.replace(a,b))
    with open(f'{S}/{k}.{suite}.log','w') as f: r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','--bail=1',*cmd],cwd=M,stdout=f,stderr=subprocess.STDOUT,env={**os.environ,'PLAT_FUZZ_SEED':'2026122310'})
    shutil.copy2(f'{T}/{F}',f'{M}/{F}'); assert subprocess.run(['cmp','-s',f'{T}/{F}',f'{M}/{F}']).returncode==0
    open(rc,'w').write(str(r.returncode))
    print(name,suite,'KILLED' if r.returncode else 'SURVIVED',flush=True)
