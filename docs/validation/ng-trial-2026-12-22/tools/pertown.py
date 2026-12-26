#!/usr/bin/env python3
"""pertown.py : one line a town out of measured/run, today → new, and the quarters by band (p on the shares of bands.json)."""
import json,gzip,glob,os,statistics as S
D=os.path.dirname(os.path.abspath(__file__))+'/../measured/run/'; C=[.011,.022,.239,.674,.891]
key=lambda n:(n.rsplit('-',1)[0],int(n.rsplit('-',1)[1]))
N=sorted({os.path.basename(f)[4:-8] for f in glob.glob(D+'new-*.json.gz')},key=key)
print('# Town by town, today → the new set\n\nQuarters by band: squalid / poor / modest / comfortable / prosperous / rich, by place in the order; the fusion towns are cut from a made-up ramp and have no quarters of this kind.\n')
print('| town | blocks | lane km | block narrow side p50 m | block area p50 m² | blocks/ha of block land | residue % | S8 s | quarters by band (new) |\n|---|---|---|---|---|---|---|---|---|')
for n in N:
    r=[]
    for s in('today','new'):
        f=f'{D}{s}-{n}.json.gz'
        if not os.path.exists(f): break
        x=json.load(gzip.open(f)); R=x['row']; b=x['blocks']; r.append((R['blocks'],R['lane m (kerb to kerb)']/1000,S.median(z[1] for z in b),S.median(z[0] for z in b),R['blocks']/R['block ha (kerb)'],100*R['residue m2']/R['built m2'],R['S8 s'])); q=x.get('quarters')
    if len(r)<2: continue
    c=[0]*6
    for z in (q or {'quarters':[]})['quarters']: c[sum(z['p']>=k for k in C)]+=1
    F=['{:.0f}','{:.1f}','{:.1f}','{:.0f}','{:.2f}','{:.2f}','{:.0f}']
    print(f'| {n} | '+' | '.join(f.format(a)+' → '+f.format(b) for f,a,b in zip(F,*r))+' | '+(' / '.join(map(str,c)) if q else '–')+' |')
