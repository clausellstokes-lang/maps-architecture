import sys,subprocess,os
sys.path.insert(0,'/home/user/maps-scratch/waves/build-M0-c-01-fix-s18/mut'); from mutants import M
R='/home/user/maps-scratch/waves/build-M0-c-01-fix-s18/m3/plat'; T='/home/user/maps-architecture/plat'
def go(): return subprocess.run([T+'/node_modules/.bin/tsx','--conditions=plat-source','/home/user/maps-scratch/waves/build-M0-c-01-fix-s18/probe/alive.mts'],env={**os.environ,'ROOT':R},cwd=T,capture_output=True,text=True).stdout.split('\n')
base=go(); print('base', sum('none' in l for l in base), [l for l in base if 'MOVED' in l or 'CROSS' in l or 'no bank' in l])
for id in sys.argv[1:]:
    m=[m for m in M if m[0]==id][0]; f=R+'/'+m[1]; src=open(T+'/'+m[1]).read(); open(f,'w').write(src.replace(m[2],m[3]))
    o=go(); open(f,'w').write(src); print(id,[(a,b) for a,b in zip(base,o) if a!=b][:14])
