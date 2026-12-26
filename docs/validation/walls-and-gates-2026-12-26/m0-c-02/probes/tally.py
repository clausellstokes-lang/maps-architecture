"""tally.py <folder>: per ground: towns, no map, walls, walls on their trace with why, held, loose runs over 15 m, nudge"""
import json,glob,sys,re,collections
D=sys.argv[1]; G=collections.defaultdict(lambda:collections.Counter()); out=[]
for f in sorted(glob.glob(D+'/*.jsonl')):
    b=f.split('/')[-1][:-6]
    L=[l for l in open(f)]
    if not L: 
        import os
        if os.path.exists(f[:-6]+'.txt'): out.append(('NOFILE',b,open(f[:-6]+'.log').read()[-300:]))
        continue
    d=json.loads(L[-1]); g=re.sub(r'-\d+(-30x6)?$',lambda m:m.group(1) or '',b); c=G[g]; c['towns']+=1
    if d.get('thrown') is not None or 'cs' not in d or d.get('failures'): c['nomap']+=1; out.append(('NOMAP',b,str(d.get('thrown'))[:300],d.get('log'),d.get('failures')))
    for s in d.get('cs') or []:
        if not s: continue
        c['walls']+=1; q=s['course']
        if q and not q['laid']: c['trace']+=1; out.append(('TRACE',b,s['k'],q['why'][:260]))
        if q and q['furtherCrossings']: c['further']+=1
        for h in (q or {}).get('held',[]): c['held:'+h['at']+':'+h['why']]+=1; 
        for h in (q or {}).get('held',[]):
            if h['why'] in('missed','far'): out.append(('HELD',b,s['k'],h))
        for r in s['loose']:
            if r[0]>1500: c['loose']+=1; out.append(('LOOSE',b,s['k'],r,'longest side',s['longest']))
    n=[max([x if isinstance(x,int) else 99999 for x in q['d']]) for q in d.get('nud',[]) if q and 'd' in q]
    for x in n:
        c['laid courses nudged']+=1
        if x>=99999: c['nudge refused']+=1; out.append(('NUDGE',b,[q.get('d') for q in d['nud']]))
        elif x>500: c['nudge>5m']+=1; out.append(('NUDGE',b,[q.get('d') for q in d['nud']]))
        elif x>100: c['nudge>1m']+=1
for g,c in G.items(): print(g,dict(c))
for o in sorted(set(map(str,out))): print(o)
