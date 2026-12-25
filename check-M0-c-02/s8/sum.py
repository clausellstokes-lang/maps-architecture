#!/usr/bin/env python3
# sum.py: the fold of check/M0-c-02-close-s8's chain (read-only; tolerant of parts not yet there). Output: D/summary.txt.
import json,os,glob,subprocess,collections
D='/home/user/maps-scratch/waves/check-M0-c-02/s8/'
def rc(p):
    try: return open(D+p).read().strip()
    except OSError: return 'MISSING'
def rep(p):
    try: return json.load(open(D+p))
    except Exception: return None
def reds(r):
    out=[]
    for t in r['testResults']:
        n=t['name'].split('/plat/')[-1]
        fa=[a['fullName'] for a in t['assertionResults'] if a['status']=='failed']
        out+=[n+' > '+x for x in fa]
        if t['status']!='passed' and not fa: out.append(n+' > (the file itself) '+str(t.get('message',''))[:160].replace('\n',' '))
    return out
print('== A gates (the tree)')
for g in ['install','lint','build','scan','verify','verify-end','scantests']: print(f'  {g}: rc {rc("gates/"+g+".rc")}')
print('== B pins, one seed (20261225)')
for m in ['mb','ma','mb-s3-242']:
    r=rep(f'pins/{m}.json'); print(f'  {m}: rc {rc("pins/"+m+".rc")}', '' if r is None else f"{r['numPassedTests']} passed, {r['numFailedTests']} failed, {r['numPendingTests']} skipped of {r['numTotalTests']}")
    if r is not None:
        for x in reds(r): print('    red: '+x[:260])
print('== C mutants (killed = rc non-zero with a failed assertion or file in the report)')
tab=subprocess.run(['python3',D+'mutants.py','table'],capture_output=True,text=True).stdout.strip().split('\n')
for b in ['BASE','BASE3']:
    r=rep(f'mut/{b}.json'); print(f'  {b}: rc {rc("mut/"+b+".rc")}', '' if r is None else f"{r['numPassedTests']} passed, {r['numFailedTests']} failed, {r['numPendingTests']} skipped")
killed=0; surv=[]
for row in tab:
    i,line,what,tests=row.split('\t'); r=rep(f'mut/{i}.json'); c=rc(f'mut/{i}.rc')
    rd=[] if r is None else reds(r)
    st='KILLED' if c not in ('0','MISSING','97') and rd else ('SURVIVED' if c=='0' else 'NO VERDICT (rc '+c+')')
    killed+=st=='KILLED'
    if st!='KILLED': surv.append(i)
    print(f'  {i}\t{line}\t{st}\t{len(rd)} red\t{what}')
    for x in rd[:6]: print('      '+x[:230])
print(f'  killed {killed} of {len(tab)}; not killed: {surv}')
print('  restore.log:', open(D+'mut/restore.log').read().strip() if os.path.exists(D+'mut/restore.log') else 'MISSING', '(empty = every mutant mirror equal to the tree)')
print('== D own census')
recs={}
for m in ['ma','mb']:
    recs[m]={}
    try:
        for l in open(D+f'store/{m}.jsonl'):
            r=json.loads(l); recs[m][r['name']]=r
    except OSError: pass
    ref=[r for r in recs[m].values() if r['refusals'] or r['thrown'] or r['bugs']]
    print(f'  {m}: {len(recs[m])} derivations, {len(ref)} refused or with a bug')
    for r in ref: print(f"    {r['name']}: {json.dumps(r['refusals'])[:330]} thrown {r['thrown']} bugs {len(r['bugs'] or [])}")
    for n,r in sorted(recs[m].items()):
        loose=[(s['enceinte'],s.get('loose')) for s in r['strips'] if s.get('ok')]
        print(f"    {n}: {r['seconds']} s; walls {[ (k,v['digest']) for k,v in r['walls'].items()]}; strips {[(s['enceinte'],s.get('faces'),s.get('lines'),s.get('longestSideCm')) if s.get('ok') else (s['enceinte'],s.get('code'),str(s.get('detail'))[:80]) for s in r['strips']]}; loose {loose}; warnings {r['warnings']}")
both=sorted(set(recs['ma'])&set(recs['mb']))
print(f'  on both sides: {len(both)}')
for n in both:
    a,b=recs['ma'][n],recs['mb'][n]
    wa={k:v['digest'] for k,v in a['walls'].items()}; wb={k:v['digest'] for k,v in b['walls'].items()}
    sa=[(s['enceinte'],s.get('lines')) for s in a['strips']]; sb=[(s['enceinte'],s.get('lines')) for s in b['strips']]
    print(f"    {n}: refused before {bool(b['refusals'] or b['bugs'])} after {bool(a['refusals'] or a['bugs'])}; walls {'EQUAL' if wa==wb else 'MOVED '+str([k for k in set(wa)|set(wb) if wa.get(k)!=wb.get(k)])}; strips {'EQUAL' if sa==sb else 'MOVED '+str([x[0] for x,y in zip(sa,sb) if x!=y] or 'count')}; crossWater live {'EQUAL' if [c['out'] for c in a['crossWater']]==[c['out'] for c in b['crossWater']] else 'MOVED'}")
print(f"  census on the towns run on both sides: refused before {sum(bool(recs['mb'][n]['refusals'] or recs['mb'][n]['bugs']) for n in both)}, after {sum(bool(recs['ma'][n]['refusals'] or recs['ma'][n]['bugs']) for n in both)}")
print('== E the stored crossWater inputs replayed')
rp={}
for m in ['ma','mb']:
    rp[m]={}
    try:
        for l in open(D+f'store/replay-{m}.jsonl'):
            r=json.loads(l); rp[m][r['name']]=r
    except OSError: pass
    print(f'  {m}: rc {rc("store/replay-"+m+".rc")}, {len(rp[m])} inputs; thrown {sum("thrown" in r for r in rp[m].values())}; equal to the live output (ma) {sum(r.get("out")==r.get("live") for r in rp[m].values())}')
    bad=[r for r in rp[m].values() if 'thrown' in r or r['twice'] or r['keptOff'] or r['sidesOverWater'] or r['notClear']]
    print(f'    rings no lawful trace can come from (a vertex twice, a kept point off the ring, a side over open water) or a crossing not clear: {len(bad)}')
    for r in bad: print('     ',json.dumps({k:v for k,v in r.items() if k not in ("banks",)})[:300])
mv=[n for n in sorted(set(rp['ma'])&set(rp['mb'])) if rp['ma'][n].get('out')!=rp['mb'][n].get('out')]
print(f"  inputs on both sides {len(set(rp['ma'])&set(rp['mb']))}; output moved on {len(mv)}:")
for n in mv: print('    '+n,'BEFORE',json.dumps({k:v for k,v in rp['mb'][n].items() if k not in ('name','live','banks')}),'AFTER',json.dumps({k:v for k,v in rp['ma'][n].items() if k not in ('name','live','banks')}))
print('== F NEAR (the tree, full strength, PLAT_SITE_SEEDS=full)'); print('  rc',rc('near/near.rc'))
try: print('  '+open(D+'near/near.log').read().strip().replace('\n','\n  ')[:6000])
except OSError: pass
for j in sorted(glob.glob(D+'near/*.rc')):
    n=os.path.basename(j)[:-3]
    if n=='near': continue
    r=rep(f'near/{n}.json'); print(f'    {n}: rc {open(j).read().strip()}', '' if r is None else f"{r['numPassedTests']} passed, {r['numFailedTests']} failed, {r['numPendingTests']} skipped, {round((max(t['endTime'] for t in r['testResults'])-r['startTime'])/1000)} s")
print('== G scan tests @1000'); r=rep('gates/scantests.json'); print('  rc',rc('gates/scantests.rc'),'' if r is None else f"{r['numPassedTests']} passed, {r['numFailedTests']} failed, files {len(r['testResults'])}")
if r is not None:
    for x in reds(r): print('    red: '+x[:260])
print('== H RELATED@1000, seed',rc('related/seed'))
tp=tf=ts=0; files=set(); allreds=[]
for j in sorted(glob.glob(D+'related/chunk-*.rc')):
    n=os.path.basename(j)[:-3]; r=rep(f'related/{n}.json')
    if r is None: print(f'    {n}: rc {open(j).read().strip()} NO REPORT'); continue
    tp+=r['numPassedTests']; tf+=r['numFailedTests']; ts+=r['numPendingTests']; files|={t['name'] for t in r['testResults']}; allreds+=reds(r)
    print(f"    {n}: rc {open(j).read().strip()} {r['numPassedTests']} passed, {r['numFailedTests']} failed")
try: want=len(open(D+'related/files.txt').read().split())
except OSError: want='?'
print(f'  list rc {rc("related/list.rc")}; files {len(files)} of {want}; {tp} passed, {tf} failed, {ts} skipped')
for x in allreds: print('    red: '+x[:260])
