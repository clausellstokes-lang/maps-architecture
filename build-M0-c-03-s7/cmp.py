import json,glob,os,sys,collections
D='/home/user/maps-scratch/waves/build-M0-c-03-s7/'
def load(s):
    r={}
    for f in glob.glob(D+s+'/*/*.json'):
        d=json.load(open(f)); r[(d['family'],d['seed'])]=d
    return r
for s in sys.argv[1:]:
    r=load(s); fam=collections.defaultdict(lambda: collections.Counter())
    print('==',s,len(r))
    for (f,_),d in sorted(r.items()):
        c=fam[f]; c['towns']+=1
        if d.get('details') or d.get('threw') or d.get('bugs'): c['refused']+=1; print('  refused',f,d['seed'],(d.get('details') or [d.get('threw')])[:1],str(d['bugs'])[:200] if not d.get('details') else '')
        if 'out' not in d: continue
        c['s4']+=1; c['unserved']+=len(d['unserved']); c['merges']+=d['merges']; c['keptGate<1m']+=d['keptGate']; c['unsmoothed']+=d['unsmoothed']; c['offGate']+=d['offGate']
        for o in d['out']:
            c['ends']+=1
            if not o['on']: c['offborder']+=1
            if 0<o['inset']<100: c['short<1m']+=1
            if o['inset']<0: c['beyond']+=1
            if o['inset']>=100: c['inside>=1m']+=1
            if o['outside']>(1 if o['inset']<0 else 0): c['midoutside']+=1
        for x in d['rungs']:
            c['rung:'+x['rung']+('+' if x['held'] else '-')+(':'+x['target'] if x.get('target') else '')]+=1
    for f,c in fam.items(): print(f,dict(c))
if len(sys.argv)==3:
    a,b=load(sys.argv[1]),load(sys.argv[2]); m=collections.Counter()
    for k in sorted(set(a)&set(b)):
        x,y=a[k],b[k]
        if x.get('s3')!=y.get('s3'): m[(k[0],'S3 DIFFERS')]+=1
        if x.get('digest')!=y.get('digest'): m[(k[0],'moved')]+=1
        else: m[(k[0],'same')]+=1
    print(m)
