#!/usr/bin/env python3
"""summary.py mut | census : what the chain has left so far."""
import sys, os, re, json, glob, subprocess
D = '/home/user/maps-scratch/waves/check-M0-c-01'; W = '/home/user/maps-scratch/waves'
if sys.argv[1] == 'mut':
    out = subprocess.run(['python3', f'{D}/mut.py', 'list'], capture_output=True, text=True).stdout.strip().split('\n')
    for line in out:
        id, what, tests = [x.strip() for x in line.split(' | ')]
        b = f'{D}/mut/{id}'
        rc = open(b + '.rc').read().strip() if os.path.exists(b + '.rc') else 'PENDING'
        red = ''
        if os.path.exists(b + '.log'):
            m = re.findall(r'^ FAIL .*?> (.*)$', open(b + '.log', errors='replace').read(), re.M)
            red = m[0][:150] if m else ''
        allrc = open(b + '.all.rc').read().strip() if os.path.exists(b + '.all.rc') else ''
        if allrc:
            m = re.findall(r'^ FAIL .*?siting/(\S+) > (.*)$', open(b + '.all.log', errors='replace').read(), re.M)
            red = ('REST: ' + ' > '.join(m[0])[:150]) if m else 'REST GREEN'
        rs = open(b + '.restored').read().strip()[-3:] if os.path.exists(b + '.restored') else '-'
        print(f'{id:4} rc={rc:8} rest={allrc or "-":2} restored={rs} | {what} | {tests} | {red}')
else:
    for store in sorted(glob.glob(f'{D}/census/*')):
        recs = [json.load(open(f)) for f in glob.glob(store + '/*/*.json')]
        name = os.path.basename(store)
        ref = [r for r in recs if r.get('threw') or r.get('details') or r.get('bugs')]
        inv = [r for r in recs if r.get('inv', {}).get('bad')]
        tw = [r for r in recs if r.get('twice') == 'DIFFERS']
        fam = {}
        for r in recs: fam[r['family']] = fam.get(r['family'], 0) + 1
        print(f'== {name}: {len(recs)} towns {fam}; refused or bugs {len(ref)}; invariants broken {len(inv)}; twice differs {len(tw)}; no slice {sum(1 for r in recs if "slice" not in r)}')
        for r in sorted(ref, key=lambda r: (r['family'], r['seed'])): print('   refused', r['family'], r['seed'], ((r.get('details') or [r.get('threw')] or ['bugs'])[0] or str(r.get('bugs')))[:170])
        for r in inv: print('   invariant', r['family'], r['seed'], r['inv']['bad'][:3])
        for r in tw: print('   twice', r['family'], r['seed'])
        if name.startswith('sample'):
            b = 'census-3' if name.endswith('s3') else 'census-5'
            same = diff = miss = 0
            for r in recs:
                p = f"{W}/{b}/{r['family']}/{r['seed']}.json"
                if not os.path.exists(p): miss += 1; continue
                q = json.load(open(p))
                if q.get('digest') == r.get('digest') and [d[:60] for d in q.get('details', [])] == [d[:60] for d in r.get('details', [])]: same += 1
                else: diff += 1; print('   DIFFERS from the builder', r['family'], r['seed'], q.get('digest'), r.get('digest'), q.get('details'), r.get('details'))
            print(f'   against the builder\'s {b}: same {same}, differs {diff}, not in its store {miss}')
        gates = sum(r['slice']['gates'] for r in recs if 'slice' in r); dropped = sum(r['slice']['dropped'] for r in recs if 'slice' in r)
        mid = sum(r['inv']['middles'] for r in recs if 'inv' in r); on = sum(r['inv']['onLine'] for r in recs if 'inv' in r)
        print(f'   gates {gates}, dropped {dropped}; middle nodes {mid}, on their line {on}; meetAgain (whole routes) {sum(r["slice"]["meet"] for r in recs if "slice" in r)}; near legs at {sum(1 for r in recs if "slice" in r for x in r["slice"]["nearCm"] if x > 0)} gates')
        ow = [r for r in recs if r.get('inv', {}).get('openOverWater', 0) > 0]
        print(f'   open edges at moved nodes that the cost rule would now close: {sum(r["inv"]["openOverWater"] for r in ow)} in {len(ow)} towns', [(r['family'], r['seed'], r['inv']['openOverWater'], r['inv'].get('routeOnIt')) for r in ow][:12])
        ao = [r for r in recs if r.get('inv', {}).get('againOutside', 0) > 0]
        print(f'   pairs that meet, part and meet again OUTSIDE (records that count it: {sum(1 for r in recs if "againOutside" in r.get("inv", {}))}): {sum(r["inv"]["againOutside"] for r in ao)} in {len(ao)} towns', [(r['family'], r['seed'], r['inv']['againOutside']) for r in ao][:12])
        if name.endswith('s5'):
            print('   S5 unserved later roads:', sum(st['unserved'] for r in recs for st in r.get('s5', [])))
