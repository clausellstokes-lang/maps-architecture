import json,glob,os,sys
D='/home/user/maps-scratch/waves/check-M0-a-06/s13'
stage=sys.argv[1]; skip=set(sys.argv[2:])
why=dict(l.rstrip('\n').split('\t') for l in open(D+'/mut/table.tsv'))
for f in sorted(glob.glob(f'{D}/mut/{stage}/*.rc')):
    n=os.path.basename(f)[:-3]
    if n in skip: continue
    try: r=json.load(open(f[:-3]+'.json'))
    except Exception as e: print(n,'no json',e); continue
    reds=sorted({(t['name'].split('/test/')[-1], a['fullName']) for t in r['testResults'] for a in t['assertionResults'] if a['status']=='failed'})
    files=[t['name'].split('/test/')[-1] for t in r['testResults'] if t['status']!='passed' and not any(a['status']=='failed' for a in t['assertionResults'])]
    print(n, '|', why.get(n,''), '| rc', open(f).read().strip(), 'failed', r['numFailedTests'], 'of', r['numTotalTests'], '| distinct', len(reds), files[:2])
    for x in reds[:int(os.environ.get('MAXR','6'))]: print('    ', x[0], '>', x[1][-140:])
