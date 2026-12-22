import json,sys,math
from shapely.geometry import Polygon,LineString,Point
from shapely.strtree import STRtree
from shapely import hausdorff_distance
def poly(rings):
    o=[(p['x'],p['y']) for p in rings[0]]; h=[[(p['x'],p['y']) for p in r] for r in rings[1:]]
    g=Polygon(o,h); return g if g.is_valid else g.buffer(0)
def load(f):
    d=json.load(open(f)); d['P']=[poly(b['rings']) for b in d['blocks']]; return d
def match(A,B):
    """each block of A: best partner in B by overlap, IoU, Hausdorff of outlines (cm)"""
    T=STRtree(B['P']); out=[]
    for i,a in enumerate(A['P']):
        best=(0,None)
        for j in T.query(a):
            inter=a.intersection(B['P'][j]).area
            if inter<=0: continue
            iou=inter/(a.area+B['P'][j].area-inter)
            if iou>best[0]: best=(iou,int(j))
        h=None
        if best[1] is not None: h=hausdorff_distance(a.exterior,B['P'][best[1]].exterior,densify=0.05)
        out.append((best[0],best[1],h))
    return out
if __name__=='__main__':
    A,B=load(sys.argv[1]),load(sys.argv[2])
    M=match(A,B); N=match(B,A)
    print('blocks',len(A['P']),len(B['P']),'area ha',round(sum(p.area for p in A['P'])/1e8,3),round(sum(p.area for p in B['P'])/1e8,3))
    for name,X in (('today -> plan',M),('plan -> today',N)):
        same=sum(1 for m in X if m[0]>0.999999); 
        b=[0]*6
        for iou,j,h in X:
            if h is None: b[5]+=1
            elif iou<0.9: b[4]+=1
            elif h<=1: b[0]+=1
            elif h<=25: b[1]+=1
            elif h<=100: b[2]+=1
            else: b[3]+=1
        print(name,'identical',same,'| <=1cm',b[0],'| <=25cm',b[1],'| <=1m',b[2],'| >1m same block',b[3],'| different (IoU<0.9)',b[4],'| none',b[5])
    d=[(round(m[0],3),i,round(m[2] or -1)) for i,m in enumerate(M) if m[0]<0.9]; print('different blocks:',d[:20])
