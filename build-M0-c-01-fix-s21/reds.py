import json,glob,csv
D='/home/user/maps-scratch/waves/build-M0-c-01-fix-s21/chain/near/'
ref={(r['file'],r['test']):r for r in csv.DictReader(open('/home/user/maps-architecture/docs/validation/walls-and-gates-2026-12-26/m0-c-01/siting-reds.tsv'),delimiter='\t')}
now={}
for f in glob.glob(D+'chunk-*.json'):
    for t in json.load(open(f))['testResults']:
        for a in t['assertionResults']:
            if a['status']=='failed': now[(t['name'].split('/')[-1],a['fullName'])]=a['failureMessages'][0].split('\n')[0]
norm=lambda k:(k[0],' '.join(k[1].split()))
R={norm(k):v for k,v in ref.items()}; N={norm(k):v for k,v in now.items()}
print(len(R),len(N),'new',[k for k in N if k not in R],'gone',[k for k in R if k not in N])
for k,v in R.items():
    if v['unpatched']=='passed': print('MOVED',k,'|',N.get(k))
