import sys,re,collections
from sum import load
R=load(sys.argv[1]); C=collections.Counter; h=C(); rows=[]
for i,r in R.items():
    for t in r.get('t',[]):
        mended=any('left out' in w or 'shards' in w for w in t['mend']); a=t['after']; land=sum(int(x) for x in re.findall(r'land (\d+)',a)); wat=bool(re.search(r'(river|estuary|tributary)',a))
        first=a.split(' ')[0].split(':')[0] if a else ''
        kind='ends in own water' if t['endIn'] else 'ends at the edge, nothing after' if not a and t['edge'] else 'nothing after' if not a else 'land first '+('then water' if wat else 'alone') if first=='land' else 'other water to its end' if land==0 else 'other water then land'
        h[(kind,'step 3' if mended else 'mended' if any('mended' in w for w in t['mend']) else 'kernel' if t['mend'] else 'fast')]+=1
        if kind not in('ends in own water','nothing after','ends at the edge, nothing after','other water to its end'): rows.append((kind,land,i,t['id'],a,t['edge'],t['flowTo'],t['mend'][:1],t.get('cut')))
for k,v in sorted(h.items()): print(v,k)
for x in sorted(rows,key=lambda x:(x[0],x[1])): print(*x,sep=' | ')
