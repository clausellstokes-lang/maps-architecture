#!/usr/bin/env python3
# mutsum.py: one line a mutant — killed/survived, the phase, and the first red test (or the file that did not load).
import json, os, subprocess
D = '/home/user/maps-scratch/waves/check-M0-c-04/s20'
ids = subprocess.check_output(['python3', D + '/mut.py', 'x', 'x', 'list']).decode().split()
for i in ids:
    rc = D + f'/mut/{i}.rc'
    why = subprocess.check_output(['python3', D + '/mut.py', 'x', i, 'why']).decode().strip()
    if not os.path.exists(rc): print(f'{i}\tPENDING\t{why}'); continue
    killed = open(rc).read().strip() == '1'
    first = ''
    for ph in ('a', 'b'):
        p = D + f'/mut/{i}.{ph}.json'
        if not os.path.exists(p): continue
        try: r = json.load(open(p))
        except Exception: first = first or f'[{ph}] no report'; continue
        for t in r['testResults']:
            fa = [a for a in t['assertionResults'] if a['status'] == 'failed']
            if fa and not first: first = f"[{ph}] {os.path.basename(t['name'])} > {fa[0]['fullName'][:150]} :: {(fa[0].get('failureMessages') or [''])[0][:160]!r}"
            if t['status'] != 'passed' and not fa and not first: first = f"[{ph}] {os.path.basename(t['name'])} DID NOT LOAD: {str(t.get('message',''))[:200]!r}"
        if not first and r.get('numFailedTests', 0) == 0 and open(D + f'/mut/{i}.{ph}.rc').read().strip() != '0': first = f'[{ph}] rc != 0 without a red test: read the log'
    print(f"{i}\t{'KILLED' if killed else 'SURVIVED'}\t{why}\t{first}")
