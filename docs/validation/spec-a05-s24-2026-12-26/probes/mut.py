import subprocess,os,json,sys
R='/home/user/maps-scratch/base-wt/plat/'; I=R+'packages/kernel/src/insert/'; W='/home/user/maps-scratch/waves/s24/'
SR,IC=I+'snapRound.ts',I+'insertChain.ts'
M=[('TREE',SR,None,None),
('FAN-OFF',SR,"    for (let i = 0; i + 2 < crossed.length && out.length < FANS; i++) {","    for (let i = 0; i + 2 < 0; i++) {"),
('FAN-CLEARS (the outer two not read against one another)',SR,"&& clears(a, A.e, c, C.e) && clears(c, C.e, a, A.e)",""),
('PAIR-OFF',IC,"        if (ctx.fifth?.pairs !== true) return null;\n        const after","        if (ctx.fifth !== null) return null;\n        const after"),
('PAIR-AFTER-OFF',IC,"if (after >= 0 && end < 0) {","if (after >= 99) {"),
('PAIR-BEFORE-OFF',IC,"        if (pprev < 0 || prevLand === null) return null;\n","        if (pprev < 99) return null;\n"),
('MID-NEEDS (a landing beside an edge left out)',SR,"if (needs.length > 2 || needs.some((k) => edges[k].level > n)) continue;","if (needs.length > 0) continue;"),
('LOOP-OFF',SR,"if (tried.has(key)) return","if (tried.has('')) return")]
os.environ['PATH']='/root/.local/bin:/opt/node24/bin:'+os.environ['PATH']
keys='6301/constructive/9792/way:5;-5203/constructive/7689/way:6;5101/constructive/528/way:6'
for name,f,a,b in M:
    keep=open(f).read()
    if a: assert keep.count(a)==1,(name,keep.count(a)); open(f,'w').write(keep.replace(a,b))
    out=W+'mut.jsonl'; open(out,'w').close()
    subprocess.run(['timeout','60','corepack','pnpm','exec','vitest','run','--project','kernel','packages/kernel/test/insert/step3-5/zz12.test.ts'],cwd=R,env={**os.environ,'ZZ_OUT':out,'ZZ_KEYS':keys,'ZZ_SETS':';'},capture_output=True)
    open(f,'w').write(keep)
    print(name,'|',' | '.join(f"{r['key'].split('/')[0]}/{r['key'].split('/')[2]} {'ok' if r['ok'] else 'REFUSED'}{' BAD' if r['bad'] else ''} {r['work']}" for r in map(json.loads,open(out))),flush=True)
