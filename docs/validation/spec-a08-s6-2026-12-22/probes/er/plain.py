import json,glob,re
from collections import Counter,defaultdict
A=defaultdict(lambda: Counter()); ex={}; 
for f in glob.glob('/home/user/maps-scratch/sweep/*-plain.json'):
    d=json.load(open(f)); a=A[d['mode']]; a['cases']+=d['runs']; a['refused']+=d['eng']['insertChain']+d['eng']['own']; a['setup']+=d['eng']['setup']; a['draws']+=d['line']['draws']; a['pass']+=d['line']['unattractedPass']+d['line']['attractedPass']; a['pms']+=round(d['pms']); a['extra']+=len(d['extra']); a['attracted']+=d['line']['attracted']; 
    for x in d['extra']: a['x:'+x[1]]+=1
    for k,v in d['steps'].items(): a['step:'+k]+=v
    for x in d['jf']:
        t=x[-1]; k='THROW' if t.startswith('THROW') else ('invalid: '+re.search(r'invalid: (.*?) —',t).group(1) if 'invalid:' in t else re.sub(r'.*?(unattracted|attracted) vs (\S+): (\w+(?:, \w+)*) .*',r'\1 \3',t.split(' — ')[0]) if ' vs ' in t else t[:60]); a[k]+=1; ex.setdefault((d['mode'],k),(d['seed'],x[0],t[:230]))
for m,a in A.items(): print(m,dict(a))
for k,v in ex.items():
    if 'minEdge' not in k[1] or 'crossing' in k[1]: print(k,v)
