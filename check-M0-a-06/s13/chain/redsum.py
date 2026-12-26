#!/usr/bin/env python3
# Every red file of RELATED@1000 / scans / NEAR run alone on the tree's mirror and on the base's: per failing test, the first
# line of its message on each side.
import glob, json, re, os
C='/home/user/maps-scratch/waves/check-M0-a-06/s13/chain'
def load(f):
    try: r=json.load(open(f))
    except Exception as e: return None
    out={}
    tot=(r['numPassedTests'],r['numFailedTests'],r.get('numPendingTests',0))
    for t in r['testResults']:
        for a in t['assertionResults']:
            if a['status']=='failed':
                out[a['fullName']]=re.sub(r'\x1b\[[0-9;]*m','',(a.get('failureMessages') or [''])[0])
        if t['status']!='passed' and not any(a['status']=='failed' for a in t['assertionResults']):
            out['(the file itself)']=str(t.get('message',''))
    return tot,out
for ft in sorted(glob.glob(C+'/jobs/red-tree-*.json')):
    fb=ft.replace('red-tree-','red-base-')
    slug=os.path.basename(ft)[9:-5]
    T=load(ft); B=load(fb)
    print('==',slug,'tree p/f/s',T and T[0],'base p/f/s',B and B[0], 'rc', open(ft[:-5]+'.rc').read().strip(), open(fb[:-5]+'.rc').read().strip())
    if not T or not B: print('   NO REPORT'); continue
    for k in sorted(set(T[1])|set(B[1])):
        mt=T[1].get(k); mb=B[1].get(k)
        if mt is None: st='BASE ONLY'
        elif mb is None: st='TREE ONLY'
        elif mt==mb: st='same text'
        elif mt.split('\n')[0]==mb.split('\n')[0]: st='same first line'
        else: st='DIFFERENT TEXT'
        print('  ',st,'|',k[-110:])
        if st in('TREE ONLY','BASE ONLY','DIFFERENT TEXT'):
            print('      tree:',(mt or '').split('\n')[0][:300]); print('      base:',(mb or '').split('\n')[0][:300])
