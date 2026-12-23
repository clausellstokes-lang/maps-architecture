"""the writer's final plan: the refuter's 'whole' + browser edges + the row of PIC-04 in M1-inv-02 + M1-lay-00 at 5 h - three waiting edges of M1-wl-01"""
from world import *
from lib import I as OLD
import math,heapq,collections
def final_plan():
    W=World(); whole(W)
    for a in ('ren-04','time-03','time-06','exp-02','exp-03','zoom-01','app-01'): W.edge(a,'pic-00')
    W.edge('inv-02','lay-04'); W.it('lay-00')['hours']=5
    drop=('M1-par-01','M1-port-06','M1-city-04')
    for d in W.ix['items']+W.work:
        if d['id']=='M1-wl-01' and 'dependsOn' in d: d['dependsOn']=[x for x in d['dependsOn'] if x not in drop]
    return W
def anc(D,k):
    s=set(); st=list(D[k])
    while st:
        x=st.pop()
        if x not in s: s.add(x); st+=list(D[x])
    return s
if __name__=='__main__':
    W=final_plan(); lines(W,'final')
    new={i['id']:i for i in W.ix['items']}; D={k:v['dependsOn'] for k,v in new.items()}
    print('items',len(new),'hours',sum(i['hours'] for i in new.values()),'over 8',[k for k,i in new.items() if i['hours']>8])
    print('movers',sum(1 for i in new.values() if i['movesOutput']),'was',sum(1 for i in OLD.values() if i['movesOutput']))
    n=collections.Counter(i['wave'] for i in new.values()); h=collections.Counter()
    for i in new.values(): h[i['wave']]+=i['hours']
    for w in range(13):
        print('wave',w,'items',n[w],'(today',sum(1 for i in OLD.values() if i['wave']==w),') hours',h[w],'(today',sum(i['hours'] for i in OLD.values() if i['wave']==w),') rounds',math.ceil(n[w]/20))
    print('rounds',sum(math.ceil(n[w]/20) for w in range(13)))
    print('before pic-01',len(anc(D,'M1-pic-01')),'before gold-03',len(anc(D,'M1-gold-03')))
    print('edges',sum(len(v) for v in D.values()),'was',sum(len(i['dependsOn']) for i in OLD.values()))
    for k in ('pic-00','pic-01','town-02','town-03','town-04','look-01','refit-01','wl-01','gold-03','dfive-01','exit-01'):
        print(k,'wave',new['M1-'+k]['wave'],'chain',W.chain(k)[0],'items before',len(anc(D,'M1-'+k)))
    cm=[i for i in new.values() if i.get('compounding')]; print('with compounding id',len(cm),sum(i['hours'] for i in cm))
    s=sum(i['hours'] for i in new.values())
    for t,a,b in (('first loops',1.11,1.33),('joint checks',1.81,2.10),('all later rounds',5.76,6.88)): print(t,round(s*a),round(s*b),round(s*a/40,1),round(s*b/40,1))
    print('5.7 lanes',round(s*1.11/5.7),round(s*1.33/5.7))
