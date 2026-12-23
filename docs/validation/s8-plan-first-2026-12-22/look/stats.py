import json,sys,math,statistics as st
sys.path.insert(0,'/home/user/maps-scratch/visual')
from compare import load,match
def q(v,p): v=sorted(v); return v[min(len(v)-1,int(p*len(v)))]
def main(a,b):
    A,B=load(a),load(b)
    key=lambda w:(w['class'],json.dumps(w['line'],sort_keys=True))
    big=lambda D:{key(w) for w in D['ways'] if w['class']!='lane'}
    ba,bb=big(A),big(B); print('non-lane ways',len(ba),len(bb),'identical',len(ba&bb),'classes',sorted({w['class'] for w in A['ways']}))
    print('wall identical',A['wall']==B['wall'],'district faces',len(A['districts']),len(B['districts']),'identical',A['districts']==B['districts'])
    for n,D in (('today',A),('new',B)):
        ar=[p.area/1e4 for p in D['P']]; ln=[sum(math.dist((u['x'],u['y']),(v['x'],v['y'])) for u,v in zip(w['line'],w['line'][1:]))/100 for w in D['ways'] if w['class']=='lane']
        comp=[4*math.pi*p.area/p.length**2 for p in D['P']]
        print(n,'blocks',len(ar),'area m2 p10/median/p90',round(q(ar,.1)),round(q(ar,.5)),round(q(ar,.9)),'| lanes',len(ln),'total km',round(sum(ln)/1000,2),'median m',round(q(ln,.5),1),'| roundness median',round(q(comp,.5),3))
main(*sys.argv[1:3])
