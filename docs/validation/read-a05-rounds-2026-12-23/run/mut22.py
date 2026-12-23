import subprocess,shutil,os,re,sys
S='/home/user/maps-scratch/spec-wt/plat/packages/kernel'; M='/home/user/maps-scratch/mut-wt/plat/packages/kernel'
I='src/insert/insertChain.ts'; W='src/insert/rewalk.ts'
muts=[('clean',I,'',''),
('reach at minEdge',I,"const reach = ATTRACT + 1;","const reach = LATTICE.minEdgeCm;"),
('reach at attractCm',I,"const reach = ATTRACT + 1;","const reach = ATTRACT;"),
('turn test dropped',I," || ux * dx + uy * dy > 0) return false;",") return false;"),
('step length dropped',I,"if (dx * dx + dy * dy < 4 * ATTRACT_SQ || ux","if (ux"),
('last edge length dropped',I,"ux * ux + uy * uy < 4 * ATTRACT_SQ || ",""),
('last point charged 7',I,"const CLEAR_LAST = 6;","const CLEAR_LAST = 7;"),
('others charged 6',I,"const CLEAR_CHARGE = 7;","const CLEAR_CHARGE = 6;"),
('limit not read',I," && tx.work.total + spent <= tx.workLimit",""),
('extended pass admitted',I," && ctx.extended !== true && ctx.own == null && nothing"," && ctx.own == null && nothing"),
('own run admitted',I," && ctx.own == null && nothing"," && nothing"),
('finer records admitted',I," && ctx.own == null && nothingFiner(p, n)"," && ctx.own == null"),
('finer edges near admitted',I,"p.halfEdges.level[h >> 1] > n || segmentsMeet","segmentsMeet"),
('back and null modes admitted',I,"shortWay && ctx.chainPath === 'watch' && ","shortWay && "),
('clear left out of the whole check too widely',I,"if (clear.has(v) && outgoing(p, v).length === 2 && outgoing(p, v).every((h) => clear.has(p.halfEdges.origin[h ^ 1]))) continue;","if (clear.has(v)) continue;"),
('no short way',I,"let shortWay = true;","let shortWay = false;\n"),
('group: own test dropped',W,"if (boxes.length > 1 && !faceMeetsBox(p, n, f, n, b)) return true;",""),
('group: first edge alone',W,"for (const b of boxes) {\n      if (left","for (const b of boxes.slice(0, 1)) {\n      if (left"),
]
for name,f,a,b in muts:
    if len(sys.argv)>1 and name not in sys.argv[1:]: continue
    subprocess.run(f'cp {S}/src/insert/*.ts {M}/src/insert/; cp -r {S}/test/insert/. {M}/test/insert/',shell=True)
    if a:
        s=open(f'{M}/{f}').read(); assert s.count(a)==1,(name,s.count(a)); open(f'{M}/{f}','w').write(s.replace(a,b))
    o=subprocess.run("corepack pnpm exec vitest run --maxWorkers=2 --project kernel packages/kernel/test/insert/step3-5/rewalk.test.ts",shell=True,cwd=M+'/../..',env=dict(os.environ,PLAT_FUZZ_RUNS='100',PLAT_FUZZ_SEED='7'),capture_output=True,text=True).stdout if f==W else ''
    red=sorted(set(re.findall(r'^ *× (.*?)(?: \d+ms)?$',o,re.M)))
    q=subprocess.run("corepack pnpm exec tsx --conditions=plat-source ../../gi/way.mts mut-wt "+os.environ.get('N','2000'),shell=True,cwd=M+'/../..',capture_output=True,text=True)
    d=re.search(r'"diff": (\d+)',q.stdout); print(f'{name} | differ {d and d.group(1)} {q.stderr[-200:] if not d else ""} | rewalk.test red {len(red)} {[r[:70] for r in red[:2]]}',flush=True)
