import subprocess,shutil,os
T='/home/user/maps-scratch/tb/plat';E=T+'/packages/layout/src/enceinte/'
M={
'XF1 untangle retry dropped':('trace.ts',"[{ p: untangle(b.ring, b.pulled, wet), smooth: true }, { p: unpulled, smooth: true }","[{ p: unpulled, smooth: true }"),
'XN1 fixed guard dropped':('trace.ts',"!fixed.has(","!new Set<string>().has("),
'XD1 any refusal skipped':('strips.ts',"if (r.code === 'E_DEGENERATE' && r.detail === 'empty') continue;","continue;"),
'X132c side takes narrowest':('strips.ts',"let top = Math.max(valueAt(t0, true), valueAt(t1, false));","let top = Math.min(valueAt(t0, true), valueAt(t1, false));"),
'X132d lost knot narrowest':('strips.ts',"halfWidthCm: Math.max(...values) * 0.5","halfWidthCm: Math.min(...values) * 0.5"),
}
def run(n):
    r=subprocess.run('PLAT_FUZZ_RUNS=1 timeout 100 corepack pnpm exec vitest run packages/layout/test/enceinte/zzb.test.ts packages/layout/test/enceinte/ways.test.ts',shell=True,cwd=T,capture_output=True,text=True);o=r.stdout+r.stderr
    print(n,'rc',r.returncode,[l.strip()[:110] for l in o.split('\n') if 'FAIL' in l or 'Tests ' in l],flush=True)
run('none')
for n,(f,a,b) in M.items():
    s=open(E+f).read();assert a in s,n
    open(E+f,'w').write(s.replace(a,b));run(n);open(E+f,'w').write(s)
