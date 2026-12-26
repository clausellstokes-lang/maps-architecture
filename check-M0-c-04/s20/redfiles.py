#!/usr/bin/env python3
# redfiles.py <near.sh out dir>: the test files (relative to plat/) with a red test, or that did not load, in that run's JSON reports.
import glob
import json
import sys

red = set()
for f in sorted(glob.glob(sys.argv[1] + '/*.json')):
    try:
        r = json.load(open(f))
    except Exception:
        continue
    for t in r['testResults']:
        if t['status'] != 'passed' or any(a['status'] == 'failed' for a in t['assertionResults']):
            name = t['name']
            for root in ('/home/user/maps-architecture/plat/', '/home/user/maps-scratch/waves/check-M0-c-04/s20/base/'):
                if name.startswith(root):
                    name = name[len(root):]
            red.add(name)
print('\n'.join(sorted(red)))
