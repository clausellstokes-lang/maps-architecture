from itemlib import *
from t11 import E47
P='plat/packages/tables/data/'
def base(W):
    # kern-00
    W.add(item('M1-kern-00','The unit frame',6,0,[],['plat/packages/kernel/src/tx/frames.ts','plat/packages/kernel/src/arena/write.ts','plat/packages/kernel/src/index/spatial.ts','plat/packages/kernel/test/unitframe/']))
    k=W.it('kern-02'); k['owns'].remove('plat/packages/kernel/src/tx/'); k['owns']+=['plat/packages/kernel/src/tx/'+f for f in ('chains.ts','index.ts','ops.ts','profile.ts','relevel.ts','savepoint.ts','state.ts','tx.ts','types.ts','writers.ts','order.ts')]
    W.edge('kern-02','kern-00'); W.edge('pool-01','kern-00')
    # pic-00
    W.add(item('M1-pic-00','The early picture',5,1,['scaf-01'],['plat/bench/src/picture/','plat/bench/test/picture/','plat/packages/testkit/src/browser/','plat/packages/testkit/test/browser/']))
    p=W.it('pic-01'); p['owns']=[o for o in p['owns'] if not o.startswith('plat/bench/')]; p['takesOver']=[{'path':'plat/bench/src/picture/','from':'M1-pic-00'},{'path':'plat/bench/test/picture/','from':'M1-pic-00'}]
    W.edge('pic-01','pic-00')
    # lay-04
    W.add(item('M1-lay-04','Standing records enter the digest',6,4,['lay-02','id-01','reg-03'],['plat/packages/layout/src/pipeline/records.ts','plat/packages/layout/test/pipeline/records/'],True,[{'path':'plat/packages/layout/src/pipeline/runner.ts','from':'M1-lay-02'}]))
    W.edge('gold-03','lay-04')
    # scaf-05
    W.add(item('M1-scaf-05','breaks',4,0,[],['plat/tools/breaks/']))
    # inv-02 with the extra rows
    W.add(item('M1-inv-02','towncheck',6,5,['town-01','inv-01'],['plat/bench/src/towncheck/','plat/bench/test/towncheck/']))
    # dist-05
    W.add(item('M1-dist-05','Relation and spread scores',5,2,['con-02','con-06','scaf-03'],['plat/packages/content/src/relations/','plat/packages/content/test/relations/']))
    W.edge('dist-01','dist-05'); W.edge('dist-03','dist-05'); W.edge('plot-05','dist-05')
    # plot-12
    W.add(item('M1-plot-12','Reserved ground',6,4,['con-08','con-09','plot-07','plot-08','plot-09'],['plat/packages/plots/src/reserved/','plat/packages/plots/test/reserved/','plat/packages/testkit/test/plots/reserved/'],True))
    W.edge('plot-10','plot-12')
    # app-13 start file
    W.add(item('M1-app-13','The owner start file',3,7,['app-10'],['plat/packages/app/start/','plat/packages/app/test/startfile/']))
    # edges
    for a,bs in E47.items(): W.edge(a,*bs)
    W.edge('cnt-09','pack-01')
    W.it('net-10')['takesOver'].append({'path':'plat/packages/layout/src/growth/mainRoads.ts','from':'M1-net-04'}); W.edge('net-10','net-05'); W.it('net-10')['hours']=8
    W.edge('net-07','wl-00'); W.edge('ren-07','con-02'); W.edge('ros-01','cnt-02')
    W.it('pool-02')['hours']=8; W.it('net-05')['hours']=8; W.it('doc-03')['hours']=8; W.it('lay-03')['hours']=6
    W.it('city-06')['movesOutput']=False
    if 'declaredShift' in W.it('city-06'): W.it('city-06').pop('declaredShift')
    for w in W.work:
        if w['id']=='M1-city-06': w.pop('declaredShift',None)
def refit(W):
    F=[('roster/settings.json','M1-con-06'),('roster/families.json','M1-con-06'),('ladder.json','M1-tab-03'),('harbour.json','M1-con-06'),('market.json','M1-con-06')]
    W.add(item('M1-refit-01','The one refit',8,8,['town-04','city-01','fit-01','fit-03','harb-01','cnt-04','cnt-01','blu-01','sit-06','net-02'],['plat/docs/build/summaries/M1-refit-01.json'],True,[{'path':P+p,'from':f} for p,f in F]))
    W.add(item('M1-wl-03','The work-limit harness',4,6,['city-01','wl-00'],['plat/bench/src/worklimits/','plat/bench/test/worklimits/']))
    i=W.it('wl-01'); i['owns']=['plat/docs/build/summaries/M1-wl-01.json']; i['hours']=3
    W.unedge('wl-01','thr-01','fit-01','fit-03','harb-01'); W.edge('wl-01','refit-01','wl-03')
    for a,h in (('fit-01',6),('fit-03',3),('harb-01',3)):
        W.unedge(a,'town-04'); W.it(a)['hours']=h; W.it(a)['movesOutput']=False
    W.edge('harb-01','sit-06','net-02'); W.edge('thr-01','refit-01'); W.edge('gold-03','refit-01')
if __name__=='__main__':
    W=World(); base(W); quiet(W,'all accepted items and edges, refits as they stand')
    W=World(); base(W); refit(W); quiet(W,'... with the one refit item')
    W=World(); base(W); refit(W); W.add(item('M1-look-01','The first look',4,8,['town-04','dist-02'],['plat/docs/build/summaries/M1-look-01.json'])); W.edge('gold-03','look-01'); W.edge('thr-01','look-01'); quiet(W,'... with look-01 before thr-01')
    W2=World(); W2.add(item('M1-look-01','The first look',4,9,['town-04','dist-02','thr-01'],['plat/docs/build/summaries/M1-look-01.json'])); W2.edge('gold-03','look-01'); quiet(W2,'plan as it is + look-01 AFTER thr-01 (no refit item)')
    print('sum hours', sum(i['hours'] for i in W.ix['items']), 'items', len(W.ix['items']), 'over 8:', [(i['id'],i['hours']) for i in W.ix['items'] if i['hours']>8])
