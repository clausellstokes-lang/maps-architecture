#!/usr/bin/env python3
"""fold.py — prints every figure of check/M0-e-03-close-s6 from the raw files of the chain (no test is run here)."""
import json, glob, os, re, collections
D='/home/user/maps-scratch/waves/check-M0-e-03/s6'; C=D+'/chain'
def lines(pat):
    out={}
    for f in sorted(glob.glob(pat)):
        for l in open(f):
            l=l.strip()
            if l:
                try: r=json.loads(l)
                except Exception: continue
                out[r['id']]=r
    return out
def rc(name):
    p=f'{C}/{name}.rc'
    return open(p).read().strip() if os.path.exists(p) else 'NO-RC'
print('== 0 chain: done' if os.path.exists(D+'/chain.done') else '== 0 chain: NOT done')
print('rc files:', {os.path.basename(f)[:-3]: open(f).read().strip() for f in sorted(glob.glob(C+'/*.rc'))})

print('\n== 1 mutants')
names=[l.strip() for l in open(D+'/mut/names.txt')] if os.path.exists(D+'/mut/names.txt') else []
kill=surv=miss=0
for n in names:
    p=f'{D}/mut/{n}'
    if not os.path.exists(p+'.rc'): print(f'{n}\tNO-RC'); miss+=1; continue
    r=open(p+'.rc').read().strip(); failed=[l.strip() for l in open(p+'.failed.txt')] if os.path.exists(p+'.failed.txt') else []
    timeouts=0; assertion=0
    try:
        j=json.load(open(p+'.json'))
        for t in j['testResults']:
            for a in t['assertionResults']:
                if a['status']=='failed':
                    m=' '.join(a.get('failureMessages') or [])
                    if 'timed out' in m.lower(): timeouts+=1
                    else: assertion+=1
    except Exception: pass
    state='CONTROL' if n=='CONTROL' else ('KILLED' if assertion>0 else ('TIMEOUT-ONLY' if timeouts>0 else 'SURVIVED'))
    if n!='CONTROL':
        if state=='KILLED': kill+=1
        else: surv+=1
    s6=[f for f in failed if f.startswith('hardening-s6')]
    print(f'{n}\t{state}\trc {r}\t{len(failed)} red ({len(s6)} in hardening-s6; {timeouts} by time)\t{(failed[0][:170] if failed else "")}')
print(f'mutants killed {kill}, not killed {surv}, without rc {miss}')

print('\n== 2 hand probes')
for m in 'TB':
    p=f'{C}/hand-{m}.json'
    print(f'-- hand-{m} rc {rc("hand-"+m)}')
    if os.path.exists(p): print(open(p).read())

print('\n== 3 near at 10 runs, seed 779804154, tree mirror against base mirror')
def reds(m):
    o=f'{C}/near10-{m}'; out={}
    if not os.path.exists(o+'/jobs.tsv'): return None
    for l in open(o+'/jobs.tsv'):
        n=l.split('\t')[0]
        try: r=json.load(open(f'{o}/{n}.json'))
        except Exception: out[('JOB-WITHOUT-REPORT',n)]=''; continue
        for t in r['testResults']:
            name=t['name'].split(f'/m{m}/')[-1]
            fa=[a for a in t['assertionResults'] if a['status']=='failed']
            for a in fa: out[(name,a['fullName'])]=re.sub(r'\s+',' ',' '.join(a.get('failureMessages') or []))[:300]
            if t['status']!='passed' and not fa: out[(name,'(the file itself)')]=str(t.get('message',''))[:300]
    return out
T=reds('T'); B=reds('B')
for m in 'TB':
    p=f'{C}/near10-{m}.log'
    if os.path.exists(p):
        for l in open(p):
            if l.startswith('near rc='): print(m, l.strip())
if T is not None and B is not None:
    by=lambda R: collections.Counter(k[0].split('/test/')[0]+'/test/'+k[0].split('/test/')[1].split('/')[0] for k in R)
    print('tree reds by folder', dict(by(T))); print('base reds by folder', dict(by(B)))
    print('red on the tree only:'); [print('  ',k, '|', T[k][:200]) for k in sorted(set(T)-set(B))]
    print('red on the base only:', len(set(B)-set(T))); [print('  ',k) for k in sorted(set(B)-set(T))][:0]
    for k in sorted(set(B)-set(T)): print('  ',k)
    both=set(T)&set(B); diff=[k for k in both if T[k][:120]!=B[k][:120]]
    print(f'red on both {len(both)}, of them with another message (first 120 chars): {len(diff)}'); [print('  ',k,'\n     T:',T[k][:160],'\n     B:',B[k][:160]) for k in diff[:20]]

print('\n== 4 scan tests at 1000 runs (tree): rc', rc('scan1000'))
try:
    j=json.load(open(C+'/scan1000.json')); print(f"files {len(j['testResults'])}, passed {j['numPassedTests']}, failed {j['numFailedTests']}")
except Exception as e: print('no report', e)

print('\n== 5 the families (unique runs; the 120 runs both sets hold are counted twice in the figures marked x2)')
FT=lines(D+'/store/fam-T-*.jsonl'); FB=lines(D+'/store/fam-B-*.jsonl')
def twice(i):
    a=i.split('|'); return a[0] not in ('dome','bowlR') and a[1]=='0' and a[2]=='2'
def famstats(F):
    s=collections.Counter()
    for i,r in F.items():
        w=2 if twice(i) else 1
        s['runs']+=1; s['runs x2']+=w
        if 'thrown' in r: s['thrown']+=1
        if 'rivers' in r: s['rivers not ok']+=1
        if 's1' in r: s['S1 refused']+=1
        if r.get('failed'): s['hard rows broken']+=1
        if r.get('stageEnd'): s['stage-end rows broken']+=1
        if r.get('retried'): s['retried x2']+=w
        for d in r.get('dropped',[]):
            s[f"dropped {d['reason']} x2"]+=w
            s[f"dropped {d['reason']} ({i.split('|')[2]} tributaries) x2"]+=w
            if d['reason']=='refused':
                why=[f['why'] for f in r.get('fallbacks',[]) if f['id']==d['id']]
                cls='at the commit (no entry)' if not why else ('end in dry land' if 'end in dry land' in why[-1] else ('stump' if 'no sound part' in why[-1] else why[-1].split("the kernel's ring: ")[-1]))
                s[f'  refused: {cls} x2']+=w
    return s
for nm,F in (('before (base mirror)',FB),('after (tree mirror)',FT)):
    print('--',nm); [print(f'   {k}: {v}') for k,v in sorted(famstats(F).items())]
common=set(FT)&set(FB)
moved=[i for i in common if (FT[i].get('out'),FT[i].get('l0'))!=(FB[i].get('out'),FB[i].get('l0'))]
hadref=lambda r: any(d['reason']=='refused' for d in r.get('dropped',[]))
print(f'runs on both sides {len(common)}; moved {len(moved)} (x2: {sum(2 if twice(i) else 1 for i in moved)}); moved WITHOUT a refused body before: {[i for i in moved if not hadref(FB[i])]}')
print('equal among the runs with no refused body before:', sum(1 for i in common if not hadref(FB[i]) and i not in moved), 'of', sum(1 for i in common if not hadref(FB[i])))
stand=0; lost=[]
for i in common:
    b=set(FB[i].get('bodies',[])); t=set(FT[i].get('bodies',[]))
    stand+=(2 if twice(i) else 1)*len(t-b)
    if b-t: lost.append((i,sorted(b-t)))
print(f'bodies that stand after and not before (x2): {stand}; bodies that stood before and not after: {lost}')
print('refused after, by run:')
for i in sorted(FT):
    for d in FT[i].get('dropped',[]):
        if d['reason']=='refused':
            why=[f['why'] for f in FT[i].get('fallbacks',[]) if f['id']==d['id']]
            print('  ',i,d['id'],'|',(why[-1] if why else 'no entry (refused at the commit)')[:150])
print('moved runs:'); [print('  ',i,'| before dropped',FB[i].get('dropped'),'| after dropped',FT[i].get('dropped'),'| retried',FB[i].get('retried'),'->',FT[i].get('retried')) for i in sorted(moved)]
print("after: second entries naming a part left out:", sum(1 for r in FT.values() for f in r.get('fallbacks',[]) if 'left out' in f['why']), "; 'where its course goes on':", sum(1 for r in FT.values() for f in r.get('fallbacks',[]) if 'where its course goes on' in f['why']))

print('\n== 6 the 4 000 rivers')
CT=lines(D+'/store/census-T-*.jsonl'); CB=lines(D+'/store/census-B-*.jsonl'); NB=lines(D+'/store/named-B.jsonl')
for k,v in NB.items(): CB.setdefault(k,v)
def cstats(Cn):
    s=collections.Counter()
    for i,r in Cn.items():
        s['rivers']+=1
        if 'thrown' in r: s['thrown']+=1
        if 's1' in r: s['S1 refused']+=1
        if r.get('otherRefusals'): s['other stages refused']+=1
        if r.get('failed'): s['hard rows broken']+=1
        if r.get('stageEnd'): s['stage-end rows broken']+=1
        if r.get('dropped'): s['with a body left out']+=1
        if r.get('retried'): s['retried']+=1
        s['ring '+str(r.get('ring'))]+=1
        for e in r.get('ends',[]):
            s['course ends on the edge']+=1
            if not e['held']: s['  not held']+=1
        ce=r.get('courseEnds')
        if ce and abs(ce[0][0]-ce[1][0])+abs(ce[0][1]-ce[1][1])<3000: s['stubs (ends under 30 m apart)']+=1
    return s
for nm,Cn in (('before (base mirror)',CB),('after (tree mirror)',CT)):
    print('--',nm); [print(f'   {k}: {v}') for k,v in sorted(cstats(Cn).items())]
    for i,r in sorted(Cn.items()):
        if 'thrown' in r or 's1' in r or r.get('failed') or r.get('dropped') or r.get('retried') or any(not e['held'] for e in r.get('ends',[])): print('   !',i,{k:r[k] for k in ('thrown','s1','failed','dropped','retried') if r.get(k)},[e for e in r.get('ends',[]) if not e['held']])
both=set(CT)&set(CB); mv=sorted(i for i in both if (CT[i].get('out'),CT[i].get('l0'))!=(CB[i].get('out'),CB[i].get('l0')))
print(f'rivers on both sides {len(both)}; moved in S1 output or L0 digest: {len(mv)}: {mv}')
for i in ('relief-60|coarse|420','relief-60|coarse|946','relief-60|default|184','relief-60|default|982','relief-60|default|639','relief-60|default|409','relief-3000|default|440','relief-3000|default|119'):
    print('  ',i,'| before',[(e['side'],e['held'],e['stretch']) for e in CB.get(i,{}).get('ends',[])],CB.get(i,{}).get('ring'),CB.get(i,{}).get('retried'),'| after',[(e['side'],e['held'],e['stretch']) for e in CT.get(i,{}).get('ends',[])],CT.get(i,{}).get('ring'),CT.get(i,{}).get('retried'))
