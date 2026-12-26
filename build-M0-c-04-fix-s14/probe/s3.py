import json,glob,statistics as st
D='/home/user/maps-scratch/waves/build-M0-c-04-fix-s14/'
def load(side): return {json.dumps(json.loads(l)['o'],sort_keys=True):json.loads(l) for f in glob.glob(D+side+'/*.jsonl') for l in open(f)}
a,b=load('c2'),load('c0')
both=[k for k in a if k in b]
def ref(r): return bool(r.get('bugs') or r.get('threw'))
def nm(o): return f"{o['fix']}{o.get('area','')} {o['seed']} {o.get('widthM','')}{' c' if o.get('centre') else ''}"
print('both',len(both),'refused base',sum(ref(b[k]) for k in both),'tree',sum(ref(a[k]) for k in both))
print('base refused',[(nm(b[k]['o']),b[k]['bugs'],'tree '+('refused' if ref(a[k]) else 'ok'),'btw',(a[k].get('between'))) for k in both if ref(b[k])])
print('newly refused',[nm(a[k]['o']) for k in both if ref(a[k]) and not ref(b[k])])
un=[k for k in both if a[k].get('later') is False and not ref(a[k]) and not ref(b[k])]
print('no bank later',len(un),'identical',sum(a[k]['dig']==b[k]['dig'] for k in un), 'first alone',sum(1 for k in un if a[k]['bounded']))
bd=[k for k in both if a[k].get('later') and 'stages' in a[k] and 'stages' in b[k]]
def last(r): return r['stages'][-1]
print('bounded',len(bd))
print('far ha tree',sorted(round(last(a[k]).get('farHa',0)/max(.01,last(a[k]).get('added',1)),2) for k in bd))
print('far ha base',sorted(round(last(b[k]).get('farHa',0)/max(.01,last(b[k]).get('added',1)),2) for k in bd))
for side,r in (('tree',a),('base',b)):
    for w in (True,False):
        S=[s for k in bd for s in r[k]['stages'][1:] if s['walled']==w]
        print(side,'walled' if w else 'open',len(S),'n',sum(s['n'] for s in S),'mains',sum(s['mains'] for s in S),'short',sum(s['short'] for s in S),'unserved',sum(len(s['unserved']) for s in S),'roads',sum(s['roads'] for s in S),'watergates',sum(s['water'] for s in S),'over',sum(s.get('roadsOver',0) for s in S),'land off',max((abs(s.get('off',0)) for s in S),default=0),'course not laid',sum(1 for s in S if s.get('course') and not s['course'][0]))
    print(side,'streets last',sum((r[k]['streets'] or [0])[-1] or 0 for k in bd),'zero',sum(1 for k in bd if not (r[k]['streets'] or [0])[-1]), 'top',sum('grown' in r[k]['top'] for k in bd))
print('long',[(nm(a[k]['o']),s['long']) for k in a if 'stages' in a[k] for s in a[k]['stages'] if s.get('long')])
print('land off',[(nm(a[k]['o']),s['k'],s['off'],s['capped']) for k in a if a[k].get('later') and 'stages' in a[k] for s in a[k]['stages'][1:] if abs(s.get('off',0))>1])
print('mains<n',[(nm(a[k]['o']),s['n'],s['mains'],s['unserved'],s['short']) for k in a if a[k].get('later') and 'stages' in a[k] for s in a[k]['stages'][1:] if s['walled'] and s['mains']<s['n']])
