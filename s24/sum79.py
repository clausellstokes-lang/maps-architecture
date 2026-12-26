W='/home/user/maps-scratch/waves/s24/'
sc={l.split('\t')[0]:l.rstrip('\n').split('\t') for l in open(W+'selfcross.tsv')}
al={};ow={}
for k in (0,1):
    for l in open(W+f'self-{k}.tsv'): c=l.rstrip('\n').split('\t'); al[c[0]]=c[1]
    for l in open(W+f'own-{k}.tsv'): c=l.rstrip('\n').split('\t'); ow[c[0]]=c[5:]
from collections import Counter
n=Counter(); rows=[]
for k in sorted(sc):
    v=('the certificate: no route (a lawful input)' if k in ow and len(ow[k])>1 and 'certified' in ow[k][1] else
       'its own segments must meet, whatever the route: '+sc[k][4]+' '+' '.join(sc[k][5:]) if 'MUST MEET' in sc[k][4] else
       'alone in the frame, refused by the commit: branches' if 'branches' in al[k] else
       'alone, as mandatory, refused by the commit: branches' if k in ow and 'branches' in ow[k][0] else 'LEFT '+sc[k][4]+' | '+al[k][:90])
    n[v.split(':')[0]]+=1; rows.append(k+'\t'+v)
open(W+'seventynine.tsv','w').write('\n'.join(rows)+'\n'); print(n); [print(r) for r in rows if '\tLEFT' in r]
