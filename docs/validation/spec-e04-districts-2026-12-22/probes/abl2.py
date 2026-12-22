import subprocess,re,json,importlib.util,sys
src=open('/home/user/maps-scratch/probe/mutants.py').read().split('for n,f,a,b in M:')[0]; exec(src)
W={'control':'nothing left out','m1':'no merge across a street','m4':'no pocket','m6':'the seat may be a speck','m8':'no limit on the wards','m9':'the limit in seed order','m10':'no count step','m11':'count step to N_d','m12':'no stop','m22':'no 100 m reach'}
for n,f,a,b in M:
  k=n.split()[0]
  if k not in W: continue
  s=open(B+f).read(); open(B+f,'w').write(s.replace(a,b) if a else s)
  try: o=subprocess.run('node_modules/.bin/tsx --conditions=plat-source bench/src/rv/final.ts',shell=True,capture_output=True,text=True,cwd=R).stdout
  finally: open(B+f,'w').write(s)
  d=json.loads(o.splitlines()[0][6:]); print(W[k].ljust(28),'count within 1: %d of %d (%+d .. %+d) | wards below: %d | over the top %.1f a town, largest %.2f x mean | pockets to a strip %d, across the wall %d |'%(d['c'],d['n'],d['lo'],d['hi'],d['w'],d['over']/d['n'],d['max'],d['p'],d['across']),o.splitlines()[-1],flush=True)
