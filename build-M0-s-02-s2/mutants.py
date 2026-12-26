import subprocess,shutil,filecmp,re
T='/home/user/maps-architecture/plat/packages/tables/'
M='/home/user/maps-scratch/waves/selfcheck-build-M0-s-02-fix-s2/plat/packages/tables/'
G,I,C,H='data/granularity.json','data/interior.json','data/cut.json','test/data/handover.ts'
sh=lambda c,v,p='M-1 2026-10-04':'"shares.%s": {"value": %s, "unit": "share", "provenance": "%s"'%(c,v,p)
fl=lambda v:'"laneFallsToAlley": {"value": %s, "unit": "none"'%v
mm=[
('L1a prosperous, rich at 49, 67.5',G,[('48.5]','49]'),('66.5]','67.5]')]),
('L1b poor lower end 12',G,[('[14.5, 28]','[12, 28]')]),
('L1c version 1',G,[('"version": 2','"version": 1')]),
('L1d one provenance architecture',G,[('[22, 42], "unit": "m", "provenance": "M-1 2026-10-04"','[22, 42], "unit": "m", "provenance": "architecture 2026-09-25"')]),
('L2a poor court +0.01, back lane -0.01',I,[(sh('court','0.355'),sh('court','0.365')),(sh('backLane','0.248'),sh('backLane','0.238'))]),
('L2b modest sums to 1.001',I,[(sh('court','0.457'),sh('court','0.458'))]),
("L2c rich through alley re-signed",I,[('"shares.throughAlley": {"value": 0, "unit": "share", "provenance": "own"','"shares.throughAlley": {"value": 0, "unit": "share", "provenance": "M-1 2026-10-04"')]),
('L3a the list ignored',H,[("OWN_CELLS[t.id]?.[rk]?.[ck]","undefined as Cell | undefined")]),
('L3b the list as any cell of the row',H,[("OWN_CELLS[t.id]?.[rk]?.[ck];","OWN_CELLS[t.id]?.[rk]?.laneFallsToAlley;"),("if (content(now) !== content(own))","if (ck === 'laneFallsToAlley' && content(now) !== content(own))")]),
('L3c one value turned in the table',I,[('__last__'+fl('false'),fl('true'))]),
('L3d one value turned in the list',H,[("comfortable: { laneFallsToAlley: laneFallsToAlley(true)","comfortable: { laneFallsToAlley: laneFallsToAlley(false)")]),
('L3e one value turned in both',(I,H),[('__4th__',''),("comfortable: { laneFallsToAlley: laneFallsToAlley(true)","comfortable: { laneFallsToAlley: laneFallsToAlley(false)")]),
('L3f the loss not asked',H,[("if (!t.has(rk, ck)) out.push(`${at(rk, ck)}: one","if (false) out.push(`${at(rk, ck)}: one")]),
('L3g the content not asked',H,[("if (content(now) !== content(own)) out","if (false) out")]),
('L4a flag false',C,[('"M-1 2026-12-23", "calibratable": true','"M-1 2026-12-23", "calibratable": false')]),
('L4b value 1.7',C,[('"value": 1.75','"value": 1.7')]),
('L4c unit m',C,[('"value": 1.75, "unit": "ratio"','"value": 1.75, "unit": "m"')]),
('L5 0.7 with the new provenance',C,[('"value": 1.6','"value": 0.7')]),
]
def run():
    r=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=1','packages/tables/test/cell','packages/tables/test/loader','packages/tables/test/data'],cwd=M+'../..',capture_output=True,text=True)
    o=re.sub('\x1b\\[[0-9;]*m','',r.stdout+r.stderr); return r.returncode,o
c,o=run(); print('clean',c,re.findall(r'Tests .*',o),flush=True)
for name,f,eds in mm:
    fs=f if isinstance(f,tuple) else (f,)
    txt={x:open(M+x).read() for x in fs}
    for k,(a,b) in enumerate(eds):
        x=fs[k] if len(fs)>1 else fs[0]; s=txt[x]
        if a.startswith('__last__'):
            a=a[8:]; i=s.rindex(a); s=s[:i]+b+s[i+len(a):]
        elif a=='__4th__':
            i=-1
            for _ in range(4): i=s.index(fl('true'),i+1)
            s=s[:i]+fl('false')+s[i+len(fl('true')):]
        else:
            assert s.count(a)==1,(name,a,s.count(a)); s=s.replace(a,b)
        txt[x]=s
    for x in fs: open(M+x,'w').write(txt[x])
    c,o=run(); fails=sorted(set(re.findall(r'FAIL +(?:\|\w+\| )?(\S+ > .*)',o)))
    print(name,'KILLED' if c else 'SURVIVES',len(fails)); [print('    ',x[:190]) for x in fails]
    for x in fs: shutil.copy2(T+x,M+x); assert filecmp.cmp(T+x,M+x,False)
    print(flush=True,end='')
