import json,glob,sys
from collections import defaultdict
S=['base','one','area','maj16','q34','all','all4','neigh']
def add(rows,name):
    A={s:defaultdict(float) for s in S}
    for r in rows:
        for s in S:
            q=r['res'][s]; a=A[s]
            for k in('wrong','wrong90','mis','harm','moves','flips','ms','holed','noear'): a[k]+=q.get(k) or 0
            a['maxW']=max(a['maxW'],q['maxW']); a['ov']+=q['flips']>0; a['bad']+=not q['ok']
            if q['rings']: a['r0']+=q['rings'][0] or 0; a['r1']+=q['rings'][1] or 0
    print('==',name,'overlays',len(rows),'moved',sum(r['moved'] for r in rows))
    for s in S:
        a=A[s]; print(f"{s:6} wrong {a['wrong']:.0f} (≥90%: {a['wrong90']:.0f}) harm {a['harm']:.0f} misfit {a['mis']/1e4:.1f} m² moves {a['moves']:.0f} flips {a['flips']:.0f} in {a['ov']:.0f} ov, width≤{a['maxW']:.1f}, rings {a['r0']:.0f}->{a['r1']:.0f}, holed {a['holed']:.0f} noear {a['noear']:.0f} ms/ov {a['ms']/max(1,len(rows)):.2f} traceFail {a['bad']:.0f}")
s6=[];o=[];un=[];n=0
for f in glob.glob('/home/user/maps-scratch/bench/*.json'):
    d=json.load(open(f)); n+=1
    for r in d['rows']:
        t=r['tag']; is6='settlementPerimeter' in t or 'overlayRing' in t or 'bufferRing' in t
        (s6 if is6 else o).append(r); 
        if not r['moved'] and any(r['res'][s]['flips'] for s in('maj16','q34','all4')): un.append((f,t))
print(n,'towns'); add(s6,'S6'); add(o,'other stages'); print('flips in unmoved overlays',len(un),un[:3])
