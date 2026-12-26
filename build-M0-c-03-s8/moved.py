"""moved.py <base dir> <proto dir>: the towns whose S4 is not the same to the byte, each with the faults on both sides"""
import json,sys,glob
load=lambda d:{x['town']:x for x in (json.load(open(f)) for f in glob.glob(d+'/*.json'))}
a,b=load(sys.argv[1]),load(sys.argv[2]); k=[t for t in a if t in b]; mv=[t for t in k if a[t].get('digest')!=b[t].get('digest')]
def f(x):
    if 'found' not in x: return 'refused '+str(x['log'])[:150]
    F=x['found']; return dict(cross=len(F['crossings']),near=len(F['near']),short=[(r['id'][5:],r['short'],r['target'],r['m']) for r in F['roads'] if r['short']>100],round=[(r['id'][5:],r['ratio'],r['m']) for r in F['roads'] if r['target']in('bank','rim') and r['ratio']>2],uns=f"{x['unsmoothed']}/{x['chains']}",moved=len(F['moved']),runs=len(F['runs']),least=x['least'])
print('compared',len(k),'the same',len(k)-len(mv),'S3 differs',sum(a[t].get('s3')!=b[t].get('s3') for t in k),'moved',len(mv))
for t in sorted(mv): print(t,'\n   base ',f(a[t]),'\n   proto',f(b[t]))
