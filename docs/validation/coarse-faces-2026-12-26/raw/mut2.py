import subprocess,re
F='/home/user/maps-scratch/s12-fin/plat/'; C=F+'packages/layout/src/growth/capacity.ts'; Lg=F+'packages/layout/src/growth/legality.ts'
M=[
('of a pair the open one may go on',C,"Number(a.open) - Number(b.open) || ",""),
('of a pair the shorter goes on',C,"b.tail - a.tail ||","a.tail - b.tail ||"),
('of a pair the one that starts there goes on',C,"Math.sign(b.at) - Math.sign(a.at)","Math.sign(a.at) - Math.sign(b.at)"),
('the tail behind a street of the close stays',C,"if (at > 0 && tail < SHORT_TAIL_CM) endAt(o,","if (false) endAt(o,"),
]
for n,f,a,b in M:
    s=open(f).read()
    if s.count(a)!=1: print('NOT APPLIED',n,s.count(a)); continue
    open(f,'w').write(s.replace(a,b))
    try: r=subprocess.run('corepack pnpm exec vitest run packages/layout/test/growth/s5cd/close.test.ts',shell=True,cwd=F,capture_output=True,text=True,timeout=120).stdout
    finally: open(f,'w').write(s)
    m=re.search(r'Tests\s+(.*)',r); print(n,'|',m.group(1) if m else 'no result',flush=True)
