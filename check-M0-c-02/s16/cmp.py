#!/usr/bin/env python3
# cmp.py <jobs file> [-v]: base against new, a line a town; flags.
import json, sys, os, math
D='/home/user/maps-scratch/waves/check-M0-c-02/s16'
jobs=[l.strip() for l in open(sys.argv[1]) if l.strip()]
verbose='-v' in sys.argv
def load(side, j):
    p=f'{D}/census-{side}/{j}.json'
    return json.load(open(p)) if os.path.exists(p) else None
def flags(r):
    """gates of a laid course that are off their straight side or bent, and untold; gates far from the old place"""
    out=[]
    if not r or not r.get('committed') or not (r.get('course') or {}).get('laid'): return out
    for i,g in enumerate(r['gates']):
        whys=[h['why'] for h in g['held']]
        left=('missed' in whys) or ('far' in whys)
        if not g['onLine']: out.append(f'gate{i}:not-on-line'); continue
        if (g['off']>3) and not left: out.append(f"gate{i}:off{g['off']:.1f}cm,t5={g['t5']:.1f}")
        if (g['off']<=3) and left: out.append(f'gate{i}:straight-but-told-left')
        if abs(g['t5'])>1 and not whys: out.append(f"gate{i}:bent{g['t5']:.1f}untold")
        if g['dOld'] is not None and g['dOld']>12000: out.append(f"gate{i}:dOld{g['dOld']/100:.1f}m")
    return out
def brief(r):
    if r is None: return 'MISSING'
    if r.get('threw'): return 'THREW'
    if not r.get('committed'): return 'REFUSED bugs=%s'%json.dumps(r.get('bugs'))[:80]
    c=r.get('course') or {}
    return f"{'course' if c.get('laid') else 'plain('+str(c.get('why'))+')'} n={r['n']} dep={r['dep']/100:.1f}m held={[(h['at'],h['index'],h['why'],h.get('turnCdeg')) for h in c.get('held',[])]}"
tot=dict(n=0,moved=0,refb=0,refn=0,newref=0,flagb=0,flagn=0,missing=0,bugs=0,arena_moved=0)
for j in jobs:
    b,n=load('base',j),load('new',j)
    if n is None or (b is None and '-newonly' not in sys.argv): tot['missing']+=1; continue
    tot['n']+=1
    fb,fn=flags(b),flags(n)
    cb=bool(b and b.get('committed')); cn=bool(n.get('committed'))
    tot['refb']+= (b is not None and not cb); tot['refn']+= (not cn); tot['newref']+= (cb and not cn)
    tot['flagb']+=len(fb); tot['flagn']+=len(fn)
    if (n.get('bugs') or []) : tot['bugs']+=1
    moved = b is not None and (b.get('lineSha')!=n.get('lineSha') or b.get('gatesSha')!=n.get('gatesSha'))
    am = b is not None and b.get('arena')!=n.get('arena')
    tot['moved']+=moved; tot['arena_moved']+=am
    if verbose or moved or am or fn or fb or not cn or (b is not None and not cb) or (b is not None and b.get('edgeSha')!=n.get('edgeSha')):
        print(f'{j}: {"MOVED" if moved else "same"}{" ARENA-DIFFERS" if am and not moved else ""}{" EDGE-DIFFERS" if b is not None and b.get("edgeSha")!=n.get("edgeSha") else ""}')
        if b is not None: print('   base:',brief(b),'FLAGS',fb)
        print('   new :',brief(n),'FLAGS',fn)
        if moved and cb and cn:
            for i,(gb,gn) in enumerate(zip(b['gates'],n['gates'])):
                d=math.hypot(gb['at']['x']-gn['at']['x'],gb['at']['y']-gn['at']['y'])
                if d>0 or verbose: print(f"      gate{i}: moved {d/100:.2f} m; base off={gb['off']:.1f}cm t5={gb['t5']:.1f} t70={gb['t70']:.1f} dOld={gb['dOld']/100:.1f}m | new off={gn['off']:.1f}cm t5={gn['t5']:.1f} t70={gn['t70']:.1f} dOld={gn['dOld']/100:.1f}m dEdge={gn['dEdge']/100:.1f}m")
print(tot)
