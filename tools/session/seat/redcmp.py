"""python3 redcmp.py <base list> <new list> : what is new, what is gone among the files both read, what has other words"""
import sys,re
def rd(p):
    d={}
    for l in open(p,encoding='utf-8'):
        if l.startswith('#') or not l.strip(): continue
        c=[x.strip() for x in l.rstrip('\n').split(' | ')] if ' | ' in l else l.rstrip('\n').split('\t')
        k=(c[0],c[1] if len(c)>1 else ''); d[k]=' | '.join(c[2:])
    return d
a,b=rd(sys.argv[1]),rd(sys.argv[2]); print(len(a),len(b)); fs={k[0] for k in b}
print('NEW'); [print('  ',k[0].split('/test/')[-1],'::',k[1][:110],'::',b[k][:230]) for k in sorted(b) if k not in a]
print('GONE in the files that ran and have reds'); [print('  ',k[0].split('/test/')[-1],'::',k[1][:110]) for k in sorted(a) if k not in b and k[0] in fs]
print('OTHER WORDS'); [print('  ',k[0].split('/test/')[-1],'::',k[1][:90],'\n      was',a[k][:150],'\n      is ',b[k][:150]) for k in sorted(b) if k in a and a[k]!=b[k]]
