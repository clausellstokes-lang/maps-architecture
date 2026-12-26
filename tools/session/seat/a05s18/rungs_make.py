"""s22-rungs.json anew from the lists of the full run with the cure (rungs2/), in the layout of the file as it stands."""
import json,sys
O='/home/user/maps-scratch/a05s18/rungs2/'; P='/home/user/maps-architecture/plat/packages/kernel/test/arr/bands/s22-rungs.json'
L={(f,m):json.load(open(f'{O}{f}-20261112-{m}.json')) for f in('main','widened') for m in('ladder','unswitched')}
old=json.load(open(P)); c=lambda v:json.dumps(v,separators=(',',':'),ensure_ascii=False)
num=lambda x:None if x is None else (int(x) if float(x)==int(x) else x)
def rows(key,make):
    out=[]
    for f in('main','widened'):
        for r in L[(f,'ladder')][key]: out.append(make(f,r))
    return out
second=rows('second',lambda f,r:{'family':f,'index':r['index'],'op':r['op'],'face':r['face'],'input':r['input']})
refused=rows('refused',lambda f,r:{'family':f,'index':r['index'],'op':r['op'],'cause':r['cause'],'input':r['input']})
face=lambda f,r:{'family':f,'index':r['index'],'face':r['face'],'read':r['read'],'commit':r['commit'],'cm':num(r['cm']),'thick':r['thick'],'input':r['input']}
mixed=rows('mixed',face); thick=rows('thick',face)
unsw=[]; base={}
for f in('main','widened'):
    seen={}; base[f]={}
    for op in('kerb','corridorUnion','bandUnion'):
        ix=sorted({r['index'] for r in L[(f,'unswitched')]['refused'] if r['op']==op})
        if ix: base[f][op]=ix
    for r in L[(f,'unswitched')]['refused']:
        seen.setdefault(r['index'],{'family':f,'index':r['index'],'ops':[],'input':r['input']})['ops'].append(r['op'])
    unsw+=[seen[k] for k in sorted(seen)]
counts={f:{'networks':L[(f,'ladder')]['networks'],'committed':L[(f,'ladder')]['committed'],'reads':L[(f,'ladder')]['reads'],'ops':L[(f,'ladder')]['ops']} for f in('main','widened')}
def block(name,rs): return f' "{name}": [],\n' if not rs else f' "{name}": [\n'+',\n'.join('  '+c(r) for r in rs)+'\n ],\n'
t='{\n "seed": 20261112,\n'+block('second',second)+block('refused',refused)+block('unswitched',unsw)+block('mixed',mixed)+block('thick',thick)+f' "base": {json.dumps(base)},\n "counts": {json.dumps(counts)}\n}}\n'
json.loads(t)
# the same writer gives the standing file back, byte for byte, from its own content
def again(o): return '{\n "seed": 20261112,\n'+''.join(block(k,o[k]) for k in('second','refused','mixed','thick'))+f' "base": {json.dumps(o["base"])},\n "counts": {json.dumps(o["counts"])}\n}}\n'
print('layout kept:',again(old)==open(P).read())
print({'second':len(second),'refused':len(refused),'unswitched':len(unsw),'mixed':len(mixed),'thick':len(thick),'base':{f:{k:len(v) for k,v in base[f].items()} for f in base}},counts)
print([ (r['family'],r['index'],r['face'],r['cm'],r['thick']) for r in thick]); print('old thick',[(r['family'],r['index'],r['face'],r['cm'],r['thick']) for r in old['thick']])
if 'write' in sys.argv: open(sys.argv[2],'w').write(t); print('written',sys.argv[2])
