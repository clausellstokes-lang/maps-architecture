import json,subprocess,glob,collections
S='/home/user/maps-scratch/waves/M0-c-03-s6'
r=[json.loads(l) for l in open(S+'/p3.jsonl')]
def run(x,s):
    P=f'{S}/dbg-{x}/plat'; L=sorted(glob.glob(P+'/node_modules/.pnpm/tsx@*/node_modules/tsx/dist/loader.mjs'))[0]
    o=subprocess.run(['node','--conditions=plat-source','--import',L,'packages/layout/test/backbone/zz-probe2.mts',str(s),str(s+1),'/dev/stdout','show'],cwd=P,capture_output=True,text=True).stdout.split('\n')
    sec={}; cur='INPUT'
    for l in o:
        w=l.split(' ')[0]
        if w in('SORTED','FOLDED','GRAPH','CHAINS'): cur=w; 
        elif l.startswith('gate:'): a,b=l.split(' ',1); sec.setdefault(cur,{})[a]=json.loads(b)
        elif l.startswith('way:') or l.startswith('['): cur='END'
    return sec
c=collections.defaultdict(list)
for x in r:
    s=x['seed']
    b,t=run('base',s),run('tree',s)
    held=lambda ps:[tuple(p[:2]) for p in ps if p[2]]
    lostb=sum(1 for g,ps in b['INPUT'].items() for h in held(ps) if h not in [tuple(p[:2]) for p in b['GRAPH'][g]])
    spur='same' if b['SORTED']==t['SORTED'] else ('tree cut less' if sum(map(len,t['SORTED'].values()))>sum(map(len,b['SORTED'].values())) else 'tree cut more')
    fold='fold same' if b['FOLDED']==t['FOLDED'] else 'fold differs'
    c[('base lost pin/held' if lostb else 'none lost','spur '+spur,fold)].append(s)
for k,v in c.items(): print(len(v),k,v[:10])
