import subprocess,re,os
T='/home/user/maps-scratch/s18-trial/plat/packages/layout/'; src=open('/home/user/maps-scratch/waves/s18/final-clusters.ts').read()
tst=open(T+'test/growth/s5ab/lane-through.test.ts').read(); old=open(T+'test/growth/s5ab/clusters.test.ts').read()
R=lambda a,b:(a,b)
M={
'0 none':[],
'1 the bar left out':[R("if (begin > 0 && lengthWithin([p, knee, start], outline) > THROUGH_CM) return THROUGH;","")],
'2 read by the flank alone':[R("lengthWithin([p, knee, start], outline) > THROUGH_CM","flank > THROUGH_CM")],
'3 40 m for 20':[R("THROUGH_CM = 2_000","THROUGH_CM = 4_000")],
'4 the other side left out':[R(": step === 0 ? [[0, false], [0, true]] as const : [[step, false], [step, true], [-step, false], [-step, true]] as const",": step === 0 ? [[0, false]] as const : [[step, false], [-step, false]] as const")],
'5 no place farther on':[R("(through && step * STEP_CM < ROAD_END_CM)","false")],
'6 ended at the first other refusal':[R("through ||= place === THROUGH;","through = place === THROUGH;")],
'7 outward alone':[R("[[step, false], [step, true], [-step, false], [-step, true]]","[[step, false], [step, true]]")],
'8 towards the gate first':[R("[[step, false], [step, true], [-step, false], [-step, true]]","[[-step, false], [-step, true], [step, false], [step, true]]")],
'9 the other side first':[R("[[step, false], [step, true], [-step, false], [-step, true]]","[[step, true], [step, false], [-step, true], [-step, false]]")],
'10 every fallen row moved':[R("(through && step * STEP_CM","(lane && step * STEP_CM")],
'11 read along the first direction, not the bent lane':[R("lengthWithin([p, knee, start], outline)","lengthWithin([p, plus(p, dir, begin)], outline)")],
'12 the last reason told':[R("if (typeof next !== 'string' || got === '') got = next;","got = next;")],
'13 the longest part, not the sum':[R("sum += (cuts[j] - cuts[j - 1]) * l;","sum = Math.max(sum, (cuts[j] - cuts[j - 1]) * l);")],
}
fs=[]
M={k:v for k,v in M.items() if k.split()[0] in ('0','11')}
for k,v in M.items():
    i=k.split()[0]; s=src
    for a,b in v:
        assert s.count(a)==1,(k,s.count(a)); s=s.replace(a,b)
    open(T+f'src/growth/zmut{i}.ts','w').write(s)
    for n,x in (('a',tst),('b',old)):
        f=f'packages/layout/test/growth/s5ab/zmut{i}{n}.test.ts'; fs.append(f)
        open('/home/user/maps-scratch/s18-trial/plat/'+f,'w').write(x.replace('src/growth/clusters.js',f'src/growth/zmut{i}.js'))
o=subprocess.run(['corepack','pnpm','exec','vitest','run','--maxWorkers=2',*fs],cwd='/home/user/maps-scratch/s18-trial/plat',capture_output=True,text=True).stdout
open('/home/user/maps-scratch/waves/s18/mut.log','w').write(o)
cur=None;d={}
for l in re.sub(r'\x1b\[[0-9;]*m','',o).split('\n'):
    m=re.search(r'zmut(\d+)([ab])\.test\.ts \(',l)
    if m: cur=(m[1],m[2]); continue
    if '×' in l and cur: d.setdefault(cur,[]).append(l.strip()[2:80])
for k in M: print(k,d.get((k.split()[0],'a')),d.get((k.split()[0],'b')))
