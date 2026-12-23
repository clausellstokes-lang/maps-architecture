from itemlib import *
E47={'cnt-09':['cnt-07','cnt-08','cnt-13'],'cnt-12':['cnt-02'],'cnt-03':['cnt-01'],'cnt-04':['cnt-01'],'cnt-10':['cnt-01','cnt-02','cnt-03','cnt-12'],'port-04':['cnt-01','cnt-02','cnt-03','cnt-12'],'cnt-08':['cnt-07'],'cnt-13':['cnt-07']}
if __name__=='__main__':
    W=World()
    for a,bs in E47.items(): W.edge(a,*bs)
    W.edge('cnt-09','pack-01'); quiet(W,'A4-07 + cnt-09 on pack-01')
    for x in ('cnt-01','cnt-02','cnt-03','cnt-04','cnt-12','cnt-10','port-04','cnt-09','ros-01','name-01','tab-01','cul-01','dist-01','ros-02'): print(x,W.it(x)['wave'],W.chain(x)[0],[d[3:] for d in W.it(x)['dependsOn']])
