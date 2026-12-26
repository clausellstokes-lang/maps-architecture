"""gxmatch.py <dir> [-v]: GX's list of quarters that are one coarse face too large, row by row, beside the close: before and after"""
import json,sys,re,os,collections
G='/home/user/maps-architecture/docs/validation/coarse-faces-2026-12-26/gx/one-face-quarters.tsv'; T='/home/user/maps-scratch/waves/trial-s12/'
rows=[l.rstrip('\n').split('\t') for l in open(G)][2:]; D=sys.argv[1]; FN=lambda n:re.sub('[^A-Za-z0-9]+','-',n)
co=[x for x in open(T+'coarse.txt').read().split('\n') if x]; al=[x for x in open(T+'all.txt').read().split('\n') if x]
by=collections.defaultdict(list); [by[r[0]].append(r) for r in rows]
c=collections.Counter(); left=[]; own=[]
for n,l in by.items():
    f=D+'/'+FN(n)+'.json'
    if not os.path.exists(f): c['not run']+=len(l); continue
    d=json.load(open(f)); lim=sum(d['band']); ins=[r for r in l if r[1]=='inside']; b=(d['joinOnly'] or [0,0])[0]
    c['inside']+=len(ins); c['outside']+=len(l)-len(ins); c['S5 reads before']+=b
    if b!=len(ins): own.append((n,len(ins),b,[r[4] for r in ins],round(lim,2)))
    for r in l:
        x0,y0,x1,y1=map(float,r[8:12])
        hit=[x['ha'] for x in d['faces'] if x['ha']>lim and x['inside']==(r[1]=='inside') and x0<=x['at'][0]<=x1 and y0<=x['at'][1]<=y1]
        c[r[1]+(' left' if hit else ' gone')]+=1
        if hit:
            why=[z['refused'] for q in d['cut'] for z in q['left']]
            left.append((n,r[1],r[4],hit,why,'street ends in it, m '+r[13]))
print(dict(c)); 
for x in left: print('LEFT',*x)
for x in own: print('COUNT',*x)
print('rows in the 135 towns',sum(r[0] in co for r in rows if r[1]=='inside'),'in the other 290',sum(r[0] in al and r[0] not in co for r in rows if r[1]=='inside'),'in towns beyond the 425',sum(r[0] not in al for r in rows if r[1]=='inside'))
