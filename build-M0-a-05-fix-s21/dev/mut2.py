import subprocess,shutil,filecmp
T='/home/user/maps-architecture/plat/packages/kernel/test/insert/step3-5/shapeOracle.ts'
M='/home/user/maps-scratch/waves/build-M0-a-05-fix-s21/tree'
F=M+'/packages/kernel/test/insert/step3-5/shapeOracle.ts'
L="    return rows.has(keyOf(next)) || passesInOneRole(p, next) ? [next] : [];\n"
muts={'O-REKEY-KEEPS-ALL':(L,"    return [next];\n"),
'O-REKEY-DROPS-ALL':(L,"    return rows.has(keyOf(next)) ? [next] : [];\n"),
'O-REKEY-STANDING-DROPPED':(L,"    return passesInOneRole(p, next) ? [next] : [];\n"),
'O-REKEY-OTHERS':("    if (d.entity !== from) return [d];\n    const next = { ...d, entity: to };\n","    const next = d.entity === from ? { ...d, entity: to } : d;\n")}
src=open(T).read()
for k,(a,b) in muts.items():
    assert src.count(a)==1,k
    s=src.replace(a,b)
    if k=='O-REKEY-OTHERS': s=s.replace("rows.has(keyOf(next)) || ","")
    open(F,'w').write(s)
    r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','packages/kernel/test/insert/step3-5/shapeOracle.test.ts'],cwd=M,capture_output=True,text=True)
    o=r.stdout+r.stderr
    print(k,'rc',r.returncode,'KILLED' if r.returncode else 'SURVIVED',sorted({l.strip()[:170] for l in o.splitlines() if 'FAIL' in l}),flush=True)
    shutil.copyfile(T,F); assert filecmp.cmp(T,F,shallow=False)
