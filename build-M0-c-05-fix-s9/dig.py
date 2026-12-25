import json,sys
D='/home/user/maps-scratch/waves/build-M0-c-05-fix-s9'
for n in sys.argv[1:]:
    b=json.load(open(f'{D}/c-base/{n}.json')); t=json.load(open(f'{D}/c-tree/{n}.json'))
    print('==',n)
    for k in ('refused','intermediates','rungs','steps'):
        if b[k]!=t[k]: print(' ',k,b[k],'\n     ->',t[k])
    if b['trimmed']!=t['trimmed']:
        for x,y in zip(b['trimmed'],t['trimmed']):
            for i,nm in ((1,'trim'),(2,'prune')):
                p=[json.dumps(q) for q in x[i]]; q=[json.dumps(z) for z in y[i]]
                print('  ',nm,x[0],'-',[z for z in p if z not in q][:8],'+',[z for z in q if z not in p][:8])
    for x,y in zip(b['streets'],t['streets']):
        p=[json.dumps(q) for q in x]; q=[json.dumps(z) for z in y]
        a=[z for z in p if z not in q]; c=[z for z in q if z not in p]
        if a or c: print('   streets -',*a[:4],sep='\n      '); print('   +',*c[:4],sep='\n      ')
    jb=[json.dumps(j) for j in b['junctions']]; jt=[json.dumps(j) for j in t['junctions']]
    print('  j-',[j for j in jb if j not in jt][:6]); print('  j+',[j for j in jt if j not in jb][:6])
