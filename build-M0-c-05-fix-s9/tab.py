import sys; sys.path.insert(0,'/home/user/maps-scratch/waves/build-M0-c-05-fix-s9')
import ana,collections
out=collections.OrderedDict()
for r in ana.rows:
    (f,s),mv,sg,leq,seq,lm,lp,wb,wt,jb,jt,_,q,b,t=r
    unm=[ (g,x) for g in b['streets'] for x in g]
    # what each a-street became
    A=[]
    for z in b['signs']:
        if z.startswith('a stage'):
            for w in z.split(': ')[1].split():
                n=[x for g in t['streets'] for x in g if x[0]==w]
                A.append(w[4:]+(':T' if n and n[0][2]=='T' else '' if n and n[0][2]=='dead' else ':?'))
    rt=(b['roots']['S5'][:8]+' '+t['roots']['S5'][:8]) if b.get('roots') else ''
    out.setdefault((f,mv),[]).append(f"{s} [{sg}] {' '.join('way:'+a for a in A)} {rt} {'' if leq else f'LINES -{lm}+{lp} ways {wb}>{wt} junc {jb}>{jt}'}".replace('  ',' '))
for k,v in out.items():
    print(k,len(v)); print('; '.join(v))
