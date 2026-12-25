import json,glob,collections,os
D='/home/user/maps-scratch/waves/check-M0-c-01/'; B='/home/user/maps-scratch/waves/census-after/'
def load(d):
    o={}
    for f in glob.glob(d+'/*/*.json'):
        r=json.load(open(f)); o[(r['family'],r['seed'])]=r
    return o
cs=load(D+'cs'); own=load(D+'own'); b=load(B)
refused=lambda r: bool(r.get('bugs')) or bool(r.get('threw'))
print('cs',len(cs),'own',len(own),'builder store',len(b))
fam=collections.defaultdict(lambda: collections.Counter())
for name,S in (('cs',cs),('own',own)):
    for k,r in sorted(S.items()):
        c=fam[(name,k[0],r['until'])]; c['towns']+=1
        if refused(r): c['refused']+=1; print('  REFUSED',name,k,r['until'],r.get('bugs'),[d[:200] for d in r.get('details',[])],str(r.get('threw',''))[:200])
        if r.get('laws'):
            L=r['laws']; f=L['fig']
            if L['bad']: c['faulty']+=1; print('  LAW',name,k,L['bad'][:4])
            c['routes']+=f['routes']; c['changed']+=f['changed']; c['nearSolved']+=round(f['nearSolved']/100); c['nearLaid']+=round(f['nearLaid']/100); c['backsSolved']+=f['backsSolved']; c['backsLaid']+=f['backsLaid']; c['onAxis']+=f['onAxis']; c['free']+=f['free']; c['meet']+=r.get('meet',0)
            c['minGate']=min(c['minGate'] or 10**9, f['minGateCm'] if f['minGateCm'] is not None else 10**9)
            c['dropped']+=r['dropped']; c['unservedS3']+=len(r['unserved']); c['redraw']+=sum(1 for x in r['rungs'] if x['rung']=='redraw'); c['drop']+=sum(1 for x in r['rungs'] if x['rung']=='drop'); c['reroute']+=sum(1 for x in r['rungs'] if x['rung']=='reroute')
            c['TofLaidDiffers']+=int(f['TofLaidDiffers']); c['movedGates']+=f['movedGates']
        if 's5unserved' in r: c['s5unserved']+=sum(r['s5unserved'])
        if name=='cs':
            if k not in b: c['notInStore']+=1
            else:
                if refused(b[k])!=refused(r): print('  REFUSAL DIFFERS from the store',k)
                if b[k].get('digest')!=r.get('digest'): c['digestDiffers']+=1; print('  DIGEST DIFFERS',k,b[k].get('digest'),r.get('digest'))
                else: c['digestSame']+=1
                if b[k]['until']!=r['until']: c['untilDiffers']+=1
for k,c in sorted(fam.items()): print(k,dict(c))
