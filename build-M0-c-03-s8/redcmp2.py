"""redcmp.py <report dir> [<report dir of the base>|list]: the reds with their words against the base's"""
import json,glob,sys,re
def reds(d):
    o={}
    for f in glob.glob(d+'/*.json'):
        for t in json.load(open(f))['testResults']:
            n=t['name'].split('/packages/')[-1]
            for a in t['assertionResults']:
                if a['status']=='failed': o[(n,a['fullName'])]=re.sub(r'\s+',' ',re.sub(r'\x1b\[[0-9;]*m','',(a['failureMessages'] or [''])[0].split('\n    at ')[0]))[:400]
            if t['status']!='passed' and not any(a['status']=='failed' for a in t['assertionResults']): o[(n,'(file)')]=str(t.get('message'))[:200]
    return o
a=reds(sys.argv[1]); f=lambda k: any(x in k[0] for x in ["s5ab/later-bank","s5ab/later-towns","towns-relief-60","s5cd/capacity","s5cd/edge","s5cd/prune"]); a={k:v for k,v in a.items() if f(k)}
if sys.argv[2]=='list':
    L={}
    for l in open('/home/user/maps-architecture/docs/validation/first-streets-2026-12-26/base-reds-j3d.txt'):
        if l.startswith('#'): continue
        p=[x.strip() for x in l.rstrip('\n').split(' | ')]; L[(p[0],p[1])]=' | '.join(p[2:-1])
    b=L
else: b=reds(sys.argv[2])
nw=[k for k in a if k not in b]; gone=[k for k in b if k not in a and (len(sys.argv)<4 or any(x in k[0] for x in sys.argv[3].split(',')))]
print(len(a),'red here,',len(b),'there; new',len(nw),'gone',len(gone))
for k in nw: print('NEW',k,a[k][:300])
for k in gone: print('GONE',k,b[k][:200])
for k in a:
    if k in b:
        n=min(len(a[k]),len(b[k]),120)
        if sys.argv[2]=='list': same=b[k][:60] in a[k] or a[k][:n]==b[k][:n]
        else: same=a[k]==b[k]
        if not same: print('WORDS',k,'\n   here ',a[k][:260],'\n   there',b[k][:260])
