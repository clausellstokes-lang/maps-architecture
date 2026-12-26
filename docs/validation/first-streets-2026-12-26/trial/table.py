"""table.py <dir>: the count by family, then each town with a fault. table.py <dir> <dir2>: also the towns whose S4 differs."""
import json,sys,glob,os,collections
def load(d): return {x['town']:x for x in (json.load(open(f)) for f in glob.glob(d+'/*.json'))}
fam=['ep20','smallriver','flat','river','r60','r60c','r3000','rivert','r60t','r3000t']
cols=['towns','refused','uns','cross','noJ','near','moved','noKind','acute','runs','runMax','gates','short','dry','long','lost']
def line(d,ks):
    r=collections.OrderedDict((c,0) for c in cols)
    for k in ks:
        x=d[k]; r['towns']+=1
        if x['thrown'] or x['refusals'] or 'found' not in x: r['refused']+=1
        if 'found' not in x: continue
        f=x['found']; r['uns']+=x['unsmoothed']; r['cross']+=len(f['crossings']); r['noJ']+=len(f['noJunction']); r['near']+=len(f['near']); r['moved']+=len([m for m in f['moved'] if m['kind']!='end'])
        r['noKind']+=len([n for n in f['noKind'] if n['kind']!='gate']); r['gates']+=len([n for n in f['noKind'] if n['kind']=='gate']); r['acute']+=len(f['acute'])
        r['runs']+=1 if f['runs'] else 0; r['runMax']=max([r['runMax']]+[q['m'] for q in f['runs']])
        for q in f['roads']:
            r['short']+=q['short']>100; r['dry']+=q['short']>100 and q.get('dryRim') is not None; r['long']+=q['ratio']>3
        r['lost']+=len(x['unserved'])
    return r
if __name__=='__main__':
    print('\t'.join(['family']+cols))
    for d in sys.argv[1:]:
        m=load(d); print('#',os.path.basename(d))
        for f in fam:
            ks=[k for k in m if k.split(':')[0]==f]
            if ks: print('\t'.join([f]+[str(v) for v in line(m,ks).values()]))
        print('\t'.join(['all']+[str(v) for v in line(m,list(m)).values()]))
