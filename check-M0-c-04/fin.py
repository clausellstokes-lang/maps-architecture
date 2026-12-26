#!/usr/bin/env python3
"""fin.py: what the chains left — mutants (stage A, stage B), NEAR, the scan tests, the second census. Reads only."""
import json,os,glob,re,sys
D='/home/user/maps-scratch/waves/check-M0-c-04'
sys.path.insert(0,D); import mut
rc=lambda p: open(p).read().strip() if os.path.exists(p) else None
print('chain.done',os.path.exists(f'{D}/chain.done'),'w2/chain.done',os.path.exists(f'{D}/w2/chain.done'))
print('--- mutants: id, stage A rc, the test that went red first, stage B rc')
alive=[]
for mid in mut.M:
    a=rc(f'{D}/mut/{mid}.rc'); b=rc(f'{D}/mut/{mid}.B.rc'); first=''
    for sfx in ('','.B'):
        p=f'{D}/mut/{mid}{sfx}.log'
        if os.path.exists(p):
            m=re.search(r'^\s*[×✗]\s*(.*)$',open(p,errors='replace').read(),re.M)
            if m and not first: first=('B: ' if sfx else '')+m.group(1)[:150]
    state='KILLED' if a=='1' or b=='1' else ('ALIVE' if a=='0' and b=='0' else ('ALIVE-A (stage B pending)' if a=='0' else f'?? rc {a} {b}'))
    if mid!='base' and state!='KILLED': alive.append(mid)
    print(f'{mid:5} A={a} B={b} {state:10} {first}')
print('not killed:',alive)
print('--- NEAR'); print(open(f'{D}/near.out').read()[-6000:] if os.path.exists(f'{D}/near.out') else 'no near.out', 'rc',rc(f'{D}/near.rc'))
print('--- scan tests rc',rc(f'{D}/scans.rc'))
if os.path.exists(f'{D}/scans.log'): print(''.join(open(f'{D}/scans.log',errors='replace').readlines()[-8:]))
