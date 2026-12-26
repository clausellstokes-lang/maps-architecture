# hunt.py <probe> <args...> -- ids: lays each mutant in a light copy of the kernel, runs a probe with a trace, prints the first lines that differ from the tree's
import subprocess,sys,os,shutil,re
from concurrent.futures import ThreadPoolExecutor
B='/home/user/maps-scratch/waves/build-a06s15'; P='/home/user/maps-architecture/plat'
i=sys.argv.index('--'); probe,args,ids=sys.argv[1],sys.argv[2:i],sys.argv[i+1:]
src=open(B+'/mut.py').read(); ns={}
exec(src[:src.index('only=sys.argv')].replace("os.makedirs(OUT, exist_ok=True)",""),ns); M={m[0].split()[0]:m for m in ns['M']}
tag='-'.join(args)
def run(id):
    root=f'{B}/light/{id}/plat'
    if not os.path.exists(root):
        os.makedirs(root+'/packages'); subprocess.run(['cp','-a',P+'/vendor',root+'/'],check=True); subprocess.run(['cp','-a',P+'/packages/kernel',root+'/packages/'],check=True)
    if not os.path.exists(root+'/node_modules'): os.symlink(P+'/node_modules',root+'/node_modules')
    for d in ('src','test'): subprocess.run(['cp','-a',f'{P}/packages/kernel/{d}/.',f'{root}/packages/kernel/{d}/'],check=True)
    if id!='tree':
        _,f,a,b,_=M[id]; s=open(f'{P}/{f}').read(); assert s.count(a)==1,(id,s.count(a)); open(f'{root}/{f}','w').write(s.replace(a,b))
    out=f'{B}/out/h-{probe[:-4]}-{tag}-{id}.txt'
    r=subprocess.run(['bash',B+'/probe/go.sh',probe,'light:'+id,*args],env={**os.environ,'TRACE':out},capture_output=True,text=True)
    if r.returncode: return id,'EXIT '+r.stderr[-300:]
    return id,out
with ThreadPoolExecutor(2) as ex: res=dict(ex.map(run,['tree']+[i for i in ids if i!='tree']))
t=open(res['tree']).read().split('\n')
for id in ids:
    if not os.path.exists(res[id]): print(id,res[id]); continue
    u=open(res[id]).read().split('\n'); d=[]; bad=set(); td={}
    for l in t: td[' '.join(l.split(' ')[:2])]=l
    for l in u:
        k=' '.join(l.split(' ')[:2]); s=l.split(' ')[0]
        if s in bad: continue
        if td.get(k)!=l: bad.add(s); d.append((td.get(k),l))
    print(id,M[id][0],'differs in',len(d)); [print('   T',(a or '')[:230],'\n   M',b[:230]) for a,b in d[:3]]
