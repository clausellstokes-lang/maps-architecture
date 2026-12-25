"""same.py a.jsonl b.jsonl: towns of b that differ from a (walls, main roads), with counts of gates and the longest road's detour"""
import json,sys,math
L=lambda f:{(d['kind'],d['seed']):d for d in map(json.loads,open(f))}
A,B=L(sys.argv[1]),L(sys.argv[2]); s=0; D=[]
def dt(d): return max((round(sum(map(math.dist,w['pts'],w['pts'][1:]))/math.dist(w['pts'][0],w['pts'][-1]),2) for w in d['ways'] if len(w['pts'])>1 and math.dist(w['pts'][0],w['pts'][-1])>5000),default=0)
for k in B:
    if k not in A or not A[k].get('walls') or not B[k].get('walls'): continue
    a,b=A[k],B[k]
    ln=lambda d:[round(sum(map(math.dist,w['pts'],w['pts'][1:]))/100) for w in d['ways']]; gt=lambda d:[sorted(map(tuple,w['main'])) for w in d['walls']]
    if gt(a)==gt(b) and ln(a)==ln(b): s+=1
    else: D.append((*k,'gates',[len(w['main']) for w in a['walls']],'->',[len(w['main']) for w in b['walls']],'longest road',dt(a),'->',dt(b)))
print('same',s,'different',len(D)); [print('  ',*d) for d in D]
