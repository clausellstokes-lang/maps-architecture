"""everything accepted, in one world: items, edges, owns, restates, hand-overs"""
from t21 import *
def both(W,i):
    return [W.it(i)]+[w for w in W.work if w['id']=='M1-'+i]
def addto(W,i,key,*vals):
    for d in both(W,i):
        if key in d or d is W.it(i):
            d.setdefault(key,[])
            for v in vals:
                if v not in d[key]: d[key].append(v)
def whole(W):
    final(W)
    W.edge('plot-05','cnt-05')
    addto(W,'pool-02','owns','plat/packages/kernel/src/invariants/whole.ts','plat/packages/kernel/test/invariants/fixtures.test.ts')
    addto(W,'con-04','owns','plat/packages/testkit/test/model/reserved/')
    addto(W,'lay-00','owns','plat/packages/testkit/test/layout/view/')
    addto(W,'con-06','restates','plat/packages/tables/test/data/golden.test.ts')
    addto(W,'scaf-01','restates','plat/packages/model/test/types/types.test.ts')
    addto(W,'kern-01','restates','plat/packages/kernel/test/arena/registry-version.test.ts','plat/packages/kernel/test/io/corrupt.test.ts')
    addto(W,'wall-01','restates','plat/packages/layout/test/enceinte/trace.test.ts')
if __name__=='__main__':
    W=World(); print('restates sample',W.it('kern-01').get('restates'),W.it('con-06').get('restates'),W.it('scaf-01').get('restates'),W.it('wall-01').get('restates'),W.it('lay-00').get('restates'))
    whole(W); quiet(W,'EVERYTHING IN ONE WORLD'); print(len(W.ix['items']),sum(i['hours'] for i in W.ix['items']))
    for a in ('site-01','site-02','site-03','site-05'): W.edge(a,'site-04')
    quiet(W,'... and the four coast and water items after M1-site-04')
