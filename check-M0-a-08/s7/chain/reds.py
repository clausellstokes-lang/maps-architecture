#!/usr/bin/env python3
# fold of RELATED@1000. usage: reds.py list | chunks | redfiles | lone | report
import json, glob, os, sys, re
D='/home/user/maps-scratch/waves/check-M0-a-08/s7/chain'
MIR='/home/user/maps-scratch/waves/check-M0-a-08/s7/mirror/'; BASE='/home/user/maps-scratch/waves/check-M0-a-08/s7/base/'
def rel(p):
    for r in (MIR,BASE):
        if p.startswith(r): return p[len(r):]
    return p
def load(pattern):
    out={}; tot=dict(files=0,passed=0,failed=0,skipped=0)
    for f in sorted(glob.glob(f'{D}/{pattern}')):
        try: j=json.load(open(f))
        except Exception as e: print('UNREADABLE',f,e); continue
        for tr in j.get('testResults',[]):
            tot['files']+=1
            fn=rel(tr['name'])
            if tr.get('status')=='failed' and not tr.get('assertionResults'):
                out[(fn,'<file failed to load>')]=(tr.get('message') or '')[:300]
            for a in tr.get('assertionResults',[]):
                st=a['status']
                if st=='passed': tot['passed']+=1
                elif st=='failed':
                    tot['failed']+=1; out[(fn,a['fullName'])]=((a.get('failureMessages') or [''])[0].split('\n')[0])[:300]
                else: tot['skipped']+=1
    return out,tot
cmd=sys.argv[1]
if cmd=='chunks':
    j=json.load(open(f'{D}/rel-list.json'))
    files=sorted(rel(t['name']) for t in j['testResults'] if 'zz-check' not in t['name'])
    open(f'{D}/rel-files.txt','w').write('\n'.join(files)+'\n')
    n=0
    for i in range(0,len(files),12):
        open(f'{D}/rel-{n:02d}.files','w').write(' '.join(files[i:i+12])+'\n'); n+=1
    print(len(files),'files',n,'chunks')
elif cmd=='redfiles':
    reds,tot=load('rel-[0-9][0-9].json')
    files=sorted({f for f,_ in reds if os.path.exists(BASE+f)})
    n=0
    for i in range(0,len(files),6):
        open(f'{D}/basered-{n:02d}.files','w').write(' '.join(files[i:i+6])+'\n'); n+=1
    print(tot,len(reds),'red tests in',len(files),'files that the base holds;',n,'base chunks')
elif cmd=='lone':
    reds,_=load('rel-[0-9][0-9].json'); base,_=load('basered-[0-9][0-9].json')
    only=sorted({f for (f,t) in reds if (f,t) not in base})
    for n,f in enumerate(only): open(f'{D}/lone-{n:02d}.files','w').write(f+'\n')
    print(len(only),'files hold a red of the tree alone')
elif cmd=='report':
    reds,tot=load('rel-[0-9][0-9].json'); base,btot=load('basered-[0-9][0-9].json'); lone,ltot=load('lone-[0-9][0-9].json')
    print('RELATED@1000 on the tree:',tot,'; base re-run of the red files:',btot,'; lone re-runs:',ltot)
    both=[k for k in reds if k in base]; same=[k for k in both if reds[k]==base[k]]
    print(len(reds),'reds;',len(both),'red on the base too (',len(same),'with the same first line);',len(reds)-len(both),'on the tree alone')
    for k in sorted(reds):
        if k in base: continue
        print('TREE-ONLY',k[0],'::',k[1][:200],'::',reds[k][:220],':: lone', 'RED' if k in lone else 'green-or-not-run')
    print('--- red on both, another first line:')
    for k in sorted(both):
        if reds[k]!=base[k]: print('BOTH*',k[0],'::',k[1][:160],'::',reds[k][:160],'|| base:',base[k][:160])
    print('--- red on both, the same first line (by file):')
    byf={}
    for k in same: byf[k[0]]=byf.get(k[0],0)+1
    for f,n in sorted(byf.items()): print('BOTH',f,n)
