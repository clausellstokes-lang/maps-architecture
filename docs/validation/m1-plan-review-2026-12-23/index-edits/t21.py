from t15 import *
import t15
RD2={'ros-01':['cnt-01','cnt-02','cnt-03','cnt-04','cnt-12'],'ros-03':['cnt-04'],'cul-01':['cnt-10'],'name-01':['cnt-07','cnt-08','cnt-09','cnt-13'],'name-02':['cnt-09','cnt-10'],
 'plot-04':['cnt-01','cnt-10'],'plot-09':['cnt-01','cnt-10'],'plot-06':['cnt-01','cnt-04'],'plot-07':['cnt-01','cnt-02','cnt-03','cnt-12'],'dist-01':['cnt-05'],'dist-03':['cnt-05'],'blu-01':['cnt-05','cnt-06'],
 'port-04':['cnt-01','cnt-02','cnt-03','cnt-12']}
N19='doc-06 prop-02 zoom-02 zoom-03 zoom-04 zoom-05 det-01 det-02 time-05 city-02 city-03 city-04 ctl-02 edge-01 edge-02 fail-01 par-01 wl-02 port-06'.split()
RG='plat/packages/tables/data/regimes.json'
def readers2(W):
    for a,bs in RD2.items(): W.edge(a,*bs)
def final(W,refititem=True):
    save=dict(t15.E47); t15.E47.clear()
    try: base(W)
    finally: t15.E47.update(save)
    W.unedge('cnt-09','pack-01'); readers2(W)
    W.it('tab-04')['takesOver'].append({'path':RG,'from':'M1-tab-03'}); W.it('net-09')['hours']=7; W.it('cnt-07')['hours']=8
    if refititem:
        refit(W); W.add(item('M1-look-01','The first look',4,8,['town-04','dist-02','app-13'],['plat/docs/build/summaries/M1-look-01.json'])); W.edge('gold-03','look-01'); W.edge('thr-01','look-01')
        W.edge('wl-01',*N19); W.it('wl-01')['hours']=7
    else:
        W.add(item('M1-look-01','The first look',4,9,['town-04','dist-02','app-13','thr-01'],['plat/docs/build/summaries/M1-look-01.json'])); W.edge('gold-03','look-01')
if __name__=='__main__':
    W=World(); readers2(W); quiet(W,'the exact reader edges alone (with port-04)'); print('edges',sum(len(v) for v in RD2.values()))
    W=World(); final(W); quiet(W,'FINAL SET, with the refit item'); print('sum',sum(i['hours'] for i in W.ix['items']),'items',len(W.ix['items']),'over 8',[i['id'] for i in W.ix['items'] if i['hours']>8])
    from collections import Counter
    print(sorted(Counter(i['wave'] for i in W.ix['items']).items()))
    W=World(); final(W,False); quiet(W,'FINAL SET, without the refit item'); print('sum',sum(i['hours'] for i in W.ix['items']),'items',len(W.ix['items']))
