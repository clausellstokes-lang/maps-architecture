import subprocess,sys,threading,queue,re
W='/home/user/maps-scratch/'; K='/plat/packages/kernel/'
R='src/arena/resolve.ts';S='src/facade/stamp.ts';D='src/io/decode.ts';E='src/io/encode.ts';P='src/insert/splitThrough.ts';V='src/invariants/whole.ts'
io='packages/kernel/test/io/fe-newer-role.test.ts';ar='packages/kernel/test/arena/fe-copy.test.ts';fa='packages/kernel/test/facade/fe-copy.test.ts';sp='packages/kernel/test/insert/step1-2/fe-shape.test.ts';iv='packages/kernel/test/invariants/fe-shape.test.ts'
since='ROLE_REGISTRY[role].since <= registry,'
M=[('CLEAN',None,'','',[io,ar,fa,sp,iv]),
('a15 NEVER (own version compared)',D,since,'ROLE_REGISTRY[role].since <= ROLE_REGISTRY_VERSION,',[io]),
('a15 LT',D,since,'ROLE_REGISTRY[role].since < registry,',[io]),
('a15 ROUTES-ONLY',D,since,'!routes || ROLE_REGISTRY[role].since <= registry,',[io]),
('a15 PARTITIONS-ONLY',D,since,'routes || ROLE_REGISTRY[role].since <= registry,',[io]),
('a15 THROW',D,'      need('+since,"      if (ROLE_REGISTRY[role].since > registry) throw new Error('x');\n      need("+since,[io]),
('a02 DEC-EQ',D,'need(registry <= ROLE_REGISTRY_VERSION','need(registry === ROLE_REGISTRY_VERSION',[ar]),
('a02 DEC-NONE',D,'need(registry <= ROLE_REGISTRY_VERSION','need(registry <= 999',[ar]),
('a02 DEC-PLUS1',D,'need(registry <= ROLE_REGISTRY_VERSION','need(registry <= ROLE_REGISTRY_VERSION + 1',[ar]),
('a02 ENC-1',E,'w.uv(ROLE_REGISTRY_VERSION)','w.uv(ROLE_REGISTRY_VERSION - 1)',[ar]),
('a02 COPY-DRIFT','test/medial/support.ts','t | 61','t | 63',[ar])]
for n,f,g,t in (('a02',R,'generationOf(stamp) < 0 || g < 0',ar),('a16',S,'generationOf(s) < 0 || g < 0',fa)):
    a,b=g.split(' || ')
    M+=[(n+' STAMP-SIDE',f,g,a,[t]),(n+' ARENA-SIDE',f,g,b,[t]),(n+' BOTH',f,g,a+' && '+b,[t]),(n+' ALWAYS',f,g,'true',[t]),(n+' NEVER',f,g,'g !== g',[t]),(n+' LE-STAMP',f,g,a.replace('< 0','<= 0')+' || '+b,[t]),(n+' LE-ARENA',f,g,a+' || '+b.replace('< 0','<= 0'),[t])]
ck="check(row.role !== 'shape',"
M+=[('a04 OFF',P,ck,"check(true,",[sp]),('a04 NO-ORDINAL-ONLY',P,ck,"check(row.role !== 'shape' || row.ordinal !== undefined,",[sp]),('a04 KIND',P,ck,"check(info.knot || info.indexed,",[sp])]
M+=[('a14 FLAG-OFF',V,"if ((p.vertices.flags[v] & VERTEX_SPLIT) === 0) return 'the vertex is not split';","",[iv]),
('a14 OWN-1',V,'own < 2','own < 1',[iv]),('a14 OWN-NE2',V,'own < 2','own !== 2',[iv]),
('a14 ALONE-OFF',V,"if (around.length === 2 &&","if (false &&",[iv]),('a14 ANY-DEGREE',V,"around.length === 2 && ","",[iv]),
('a14 BOTH-SIDES',V,"around.every((es) => es.every","around.some((es) => es.every",[iv]),
('a14 EDGE-LEVEL',V,"    .filter((h) => p.halfEdges.level[h >> 1] <= m)\n","",[iv]),('a14 ROW-LEVEL',V,".filter((x) => R.level[x] <= m).map",".map",[iv]),
('a14 CALL-OFF',V,"if (info.name === 'shape' &&","if (info.name === 'zz' as never &&",[iv])]
q=queue.Queue(); [q.put(m) for m in M]; out={}
def w(i):
    while True:
        try: n,f,a,b,ts=q.get_nowait()
        except queue.Empty: return
        root=W+f'mut{i}'
        if f:
            s=open(root+K+f).read()
            if s.count(a)!=1: out[n]=f'NOT APPLIED {s.count(a)}'; continue
            open(root+K+f,'w').write(s.replace(a,b))
        r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1',*ts],cwd=root+'/plat',capture_output=True,text=True,timeout=170)
        if f: open(root+K+f,'w').write(s)
        t=re.search(r'Tests +(.*)',r.stdout+r.stderr); out[n]=('green' if r.returncode==0 else 'RED')+' '+(t.group(1) if t else (r.stdout+r.stderr)[-200:])
T=[threading.Thread(target=w,args=(i,)) for i in (1,2)]
[t.start() for t in T];[t.join() for t in T]
for m in M: print(f'{m[0]:36} {out.get(m[0])}')
