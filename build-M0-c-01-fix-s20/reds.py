import json,glob,sys,re
O='/home/user/maps-scratch/waves/build-M0-c-01-fix-s20/'; S18='/home/user/maps-scratch/waves/build-M0-c-01-fix-s18/'
R={}
for l in open('/home/user/maps-architecture/docs/validation/walls-at-rivers-2026-12-25/reds-after-s18.txt'):
    if l.startswith('#') or ' | ' not in l: continue
    c=l.rstrip('\n').split(' | '); R[(c[1].strip(),c[2].strip())]=(c[0].strip(),' | '.join(c[3:]))
def read(g):
    d={}
    for f in glob.glob(g):
        for r in json.load(open(f))['testResults']:
            n='layout/test/'+r['name'].split('/layout/test/')[-1]
            for t in r['assertionResults']: d[(n,t['fullName'].strip())]=(t['status'],(t['failureMessages'] or [''])[0].split('\n')[0])
    return d
for d in sys.argv[1:]:
    N=read(O+d+'/*.json'); B=read(S18+d+'/*.json'); 
    red=[k for k in N if N[k][0]=='failed']; print(d,'passed',sum(v[0]=='passed' for v in N.values()),'red',len(red),'files',len({k[0] for k in N}))
    n=0
    for k in red:
        if k not in R:
            m=[q for q in R if q[0]==k[0] and (q[1][:60]==k[1][:60])]
            print('NOT ON THE LIST',k,N[k][1][:200],'| S18 store:',B.get(k),'| near names',len(m))
        else:
            n+=1
            if k in B and B[k][1]!=N[k][1]: print('OTHER WORDS THAN S18',k[0].split('/')[-1],k[1][:90],'\n   ',B[k][1][:160],'\n   ',N[k][1][:160])
    print('on the list',n,'green now, red in S18 store',[k for k in N if N[k][0]=='passed' and B.get(k,('',))[0]=='failed'])
