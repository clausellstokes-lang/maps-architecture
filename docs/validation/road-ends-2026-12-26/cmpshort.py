import re,sys
from math import comb
for l in open(sys.argv[1]):
    c=[x.strip() for x in l.split('|')]
    if len(c)>7 and 'not measured' not in l and (c[3]!=c[4] or c[5]!=c[6] or c[1]=='1'):
        g=[int((re.match(r'\d+',x) or [0])[0]) for x in (c[7],c[8])]; n=sum(g)
        p=min(1,2*sum(comb(n,k) for k in range(max(g),n+1))/2**n) if n else 1
        print(c[1],c[2][:42],'|',c[3],'>',c[4],'|',c[5],'>',c[6],f'| +{g[0]} -{g[1]} p={p:.2f}')
