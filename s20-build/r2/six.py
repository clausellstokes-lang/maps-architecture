import json,glob
for f in glob.glob('/home/user/maps-scratch/waves/s20-build/six/*.json'):
  r=json.load(open(f))
  for t in r['testResults']:
    if 's5cd/capacity' in t['name'] or 's5cd/prune' in t['name'] or 's5cd/edge' in t['name']:
      for a in t['assertionResults']:
        if a['status']!='passed': print(a['status'],t['name'][-20:],a['fullName'][:200])
