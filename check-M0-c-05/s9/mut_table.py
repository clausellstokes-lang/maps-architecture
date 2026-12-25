import json,glob,os,subprocess
D='/home/user/maps-scratch/waves/check-M0-c-05/s9/'
def reds(f):
    try: r=json.load(open(f))
    except Exception: return None
    out={}
    for t in r['testResults']:
        for a in t['assertionResults']:
            if a['status']=='failed': out[(os.path.basename(t['name']), a['fullName'])]=(a.get('failureMessages') or [''])[0].split('\n')[0][:160]
        if t['status']!='passed' and not any(a['status']=='failed' for a in t['assertionResults']): out[(os.path.basename(t['name']),'FILE')]=str(t.get('message',''))[:160]
    return out, r['numPassedTests'], r['numFailedTests']
names=dict(l.rstrip('\n').split('\t')[0::2] for l in subprocess.run(['python3',D+'mutants.py','list'],capture_output=True,text=True).stdout.splitlines())
ctrl={}
for f in glob.glob(D+'m/control.*.json'):
    s=os.path.basename(f).split('.')[1]; x=reds(f); ctrl[s]=x
print('CONTROL:', {s:(x[1],x[2]) if x else None for s,x in ctrl.items()})
rows=[]
for mid in names:
    cells=[]; killed=False
    for f in sorted(glob.glob(D+f'm/{mid}.*.json')+[p for p in glob.glob(D+f'm/{mid}.*.rc') if not os.path.exists(p[:-3]+'.json')]):
        s=os.path.basename(f).split('.')[1]
        x=reds(f) if f.endswith('.json') else None
        if x is None: cells.append(f'{s}: no report (rc {open(D+f"m/{mid}.{s}.rc").read().strip() if os.path.exists(D+f"m/{mid}.{s}.rc") else "?"})'); continue
        c=ctrl.get(s)
        new=[k for k in x[0] if c is None or k not in c[0] or c[0][k]!=x[0][k]]
        if new: killed=True
        cells.append(f'{s}: {x[2]} red of {x[1]+x[2]} ({len(new)} beyond control)')
    rows.append((mid,names[mid],'; '.join(cells),'KILLED' if killed else 'SURVIVED' if cells else 'not run'))
with open(D+'mutants.tsv','w') as o:
    for r in rows: o.write('\t'.join(r)+'\n'); print('\t'.join(r))
print(sum(r[3]=='KILLED' for r in rows),'killed of',len(rows))
