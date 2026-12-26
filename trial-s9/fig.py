from sum import load
import collections,re
B=load('base');A=load('fin2');f2=load('f2'); l2=load('l2')
cuts=[(i,t) for i,r in A.items() for t in r['t'] if t['cut']]
print('cut',len(cuts),'runs',len({i for i,_ in cuts}),'on fast',sum(not t['mend'] for _,t in cuts),'mended',sum(any('mended' in w for w in t['mend']) for _,t in cuts))
print('flowTo set where none',sum(t['flowTo'] is None for _,t in cuts),'changed',[(i,t['id'],t['flowTo'],t['cut']['flowTo']) for i,t in cuts if t['flowTo'] not in(None,t['cut']['flowTo'])])
print('rings same as LINE 1 alone in the 94', sum(A[i]['rings']==f2[i]['rings'] for i in f2)); print('runs with a move',sum(A[i]['dOut']!=B[i]['dOut'] for i in B),'LINE2 alone',sum(l2[i]['dOut']!=B[i]['dOut'] for i in B),'L0 moved',sum(A[i]['dL0']!=B[i]['dL0'] for i in B),'rings moved outside the 94',[i for i in B if A[i]['rings']!=B[i]['rings'] and i not in f2])
o=[(set(B[i]['outf'].split())-set(l2[i]['outf'].split()),set(l2[i]['outf'].split())-set(B[i]['outf'].split())) for i in B]; print('outfalls LINE 2 alone gone',sum(len(a) for a,_ in o),'new',sum(len(b) for _,b in o),'runs',sum(bool(a or b) for a,b in o))
print('knots dropped max',max((t['cut']['knots'][0] or 0)-(t['cut']['knots'][1] or 0) for _,t in cuts),'metres off',min(t['len']-t['cut']['lenM'] for _,t in cuts),max(t['len']-t['cut']['lenM'] for _,t in cuts))
f=open('/home/user/maps-architecture/docs/validation/rivers-2026-12-26/s9/courses-ended.tsv','w'); f.write('run\tbody\tthen, m\tflowTo before\tflowTo after\tended at\tmetres off the course\tcontrol knots before, after\n')
for i,t in sorted(cuts,key=lambda x:x[0]): c=t['cut']; f.write(f"{i}\t{t['id']}\t{t['after']}\t{t['flowTo']}\t{c['flowTo']}\t({c['end']['x']}, {c['end']['y']})\t{t['len']-c['lenM']}\t{c['knots'][0]}, {c['knots'][1]}\n")
f=open('/home/user/maps-architecture/docs/validation/rivers-2026-12-26/s9/mended.tsv','w'); f.write('run\tbody\tmade m2\tkept before\tkept after\tshare before\tshare after\tshare after with the named\treport after\n')
for i in sorted(B):
    b={t['id']:t for t in B[i]['t']}; a={t['id']:t for t in A[i]['t']}
    from sum import named
    for q in sorted(set(a)|set(b)):
        x=b.get(q);y=a.get(q)
        if any(any('mended' in w for w in z['mend']) for z in (x,y) if z): f.write(f"{i}\t{q}\t{(y or x)['made']}\t{x['kept'] if x else 'refused'}\t{y['kept'] if y else 'refused'}\t{x['kept']/x['made'] if x else 0:.3f}\t{y['kept']/y['made'] if y else 0:.3f}\t{(y['kept']+named(y))/y['made'] if y else 0:.3f}\t{'; '.join(y['mend'][1:]) if y else ''}\n")
