import json
P='/home/user/maps-architecture/plat/packages/kernel/test/arr/bands/'
old=json.load(open(P+'s22-rungs.json')); S={c['key']:c for c in json.load(open(P+'s23-cases.json'))['networks']}
C={c['name']:c for c in json.load(open('/home/user/maps-architecture/docs/validation/spec-a09-s23-2026-12-26/cases.json'))}
F='/home/user/maps-scratch/waves/s23/fuzzout/'
runs={f:json.load(open(F+f'{f}-20261112-ladder.json')) for f in('main','widened')}
j=lambda o: json.dumps(o,separators=(',',':'))
row=lambda f,r:{'family':f,'index':r['index'],'face':r['face'],'read':r['read'],'commit':r['commit'],'cm':r['cm'],'thick':r['thick']}
out={}
second=[{'family':f,'index':r['index'],'op':r['op'],'face':r['face'],'input':r['input']} for f in runs for r in runs[f]['second']]
refused=[{'family':f,'index':r['index'],'op':r['op'],'cause':r['cause'],'input':r['input']} for f in runs for r in runs[f]['refused'] if 'wrote the L2 index' not in r['cause']]
mixed=[row(f,r) for f in runs for r in runs[f]['mixed']]; thick=[row(f,r) for f in runs for r in runs[f]['thick']]; wide=[{**row(f,r),'input':r['input']} for f in runs for r in runs[f]['wide']]
else_=[{'family':'main','seed':3,'index':i,'op':'bandUnion','face':None,'input':S[str(i)]['input']} for i in(931,2377)]
else_+=[{'family':'main','seed':s,'index':i,'op':'bandUnion','face':None,'input':C[n]['input']} for s,i,n in((7,9995,'main 7 no 9995 bandUnion'),(13,9735,'main 13 no 9735 bandUnion'))]
unsw=[u for u in old['unswitched'] if not(u['family']=='widened' and u['index']==85)]
base=old['base']; base['widened']['corridorUnion']=[i for i in base['widened']['corridorUnion'] if i!=85]
counts={f:{k:runs[f][k] for k in('networks','committed','reads','ops')} for f in runs}
L=lambda xs:'[\n'+',\n'.join('  '+j(x) for x in xs)+'\n ]' if xs else '[]'
t='{\n "seed": 20261112,\n "second": '+L(second)+',\n "elsewhere": '+L(else_)+',\n "refused": '+L(refused)+',\n "unswitched": '+L(unsw)+',\n "mixed": '+L(mixed)+',\n "thick": '+L(thick)+',\n "wide": '+L(wide)+',\n "base": '+j(base)+',\n "counts": '+j(counts)+'\n}\n'
json.loads(t); open(P+'s22-rungs.json','w').write(t)
print('second',len(second),'refused',len(refused),'mixed',len(mixed),'thick',len(thick),{f:len(runs[f]['thick']) for f in runs},'wide',wide,counts, len(t))
for f in runs: print(f, sum(1 for r in runs[f]['thick'] if r['index']<6000), runs[f]['faces'])
