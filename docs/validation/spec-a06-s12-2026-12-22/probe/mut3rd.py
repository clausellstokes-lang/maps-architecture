import subprocess,re
B='/home/user/maps-scratch/'
M=[('a16 QI','proto','src/facade/notBuilt.ts',"choices: ['C-0207']","choices: []",'facade/stubs'),
('a16 QI2','proto','src/facade/notBuilt.ts',"choices: ['C-0207']","choices: ['C-0041']",'facade/stubs'),
('a16 QI3','proto','src/facade/notBuilt.ts',"choices: ['C-0089']","choices: ['C-9999']",'facade/stubs'),
('a16 QLlate (one walk)','proto','test/facade/stubs.test.ts',"  alias(sf);\n  const visit = (n: ts.Node): void => {\n","  const visit = (n: ts.Node): void => {\n    if (ts.isImportSpecifier(n) && helpers.has((n.propertyName ?? n.name).text)) local.add(n.name.text);\n",'facade/stubs'),
('a15 A8','proto','src/io/encode.ts',"fail(`a level-${r} route through pair ${e} has no endpoint of level ≤ ${r}`)","(() => { throw new Error(`notBuilt('M1'): a level-${r} route through pair ${e} has no endpoint of level ≤ ${r}`); })()",'io/fe-ring'),
('a02 FLAG-OFF','proto','src/arena/debug.ts',"let assertions = typeof PLAT_DEBUG_BUILD === 'undefined' || PLAT_DEBUG_BUILD !== false;","let assertions = true;",'arena/fe-flag'),
('a02 FLAG-UNDEF','proto','src/arena/debug.ts',"typeof PLAT_DEBUG_BUILD === 'undefined' || PLAT_DEBUG_BUILD !== false;","typeof PLAT_DEBUG_BUILD !== 'undefined' && PLAT_DEBUG_BUILD !== false;",'arena/fe-flag'),
('a06 SLOT-ORDER','q194','src/tx/tx.ts',"list.sort((a, b) => compareVertices(p, rowElement(p, a), rowElement(p, b)) ||","list.sort((a, b) => a - b ||",'tx/fe-order'),
('a06 C41','q194','src/tx/tx.ts',"const o = before.ownerOf(d.level, f);","const o = p.faces[d.level].owner[f];",'tx/fe-order')]
for n,t,f,a,b,T in M:
    p=f'{B}{t}/plat/packages/kernel/{f}'; s=open(p).read(); assert s.count(a)==1,(n,s.count(a)); open(p,'w').write(s.replace(a,b))
    r=subprocess.run(['corepack','pnpm','exec','vitest','run','--project','kernel','--maxWorkers=1',f'packages/kernel/test/{T}.test.ts'],cwd=f'{B}{t}/plat',capture_output=True,text=True); open(p,'w').write(s)
    m=re.search(r'Tests +(.*)',r.stdout); print(f'{n:26}','green' if r.returncode==0 else 'RED',m.group(1) if m else '')
