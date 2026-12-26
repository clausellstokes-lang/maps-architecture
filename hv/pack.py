"""python3 pack.py <raw folder> <out.tsv>: a line a town: digests of the main roads, side streets, walls and stages' records, roads by stage, gates, unserved, failures"""
import json,glob,os,sys,hashlib
h=lambda o:hashlib.sha256(json.dumps(o).encode()).hexdigest()[:12]
with open(sys.argv[2],'w') as o:
    o.write('town\tmain\tside\twalls\tstages\troads by stage\tgates\tunserved\tlog\tfailures\n')
    for f in sorted(glob.glob(sys.argv[1]+'/*.jsonl')):
        d=json.loads(open(f).readlines()[-1]); m=[w for w in d['net'] if w['c'] in('primary','through')]; q=[[s['k'],s['walled'],s['n'],s['short'],s['unserved'],s['outline']] for s in d['stages']]
        o.write('\t'.join(map(str,[os.path.basename(f)[:-6],h([w['pts'] for w in m]),h([w['pts'] for w in d['net'] if w['c'] not in('primary','through')]),h(d['walls']),h(q),'/'.join(str(sum(w['s']==k for w in m)) for k in(1,2,3)),sum(len(w['main']) for w in d['walls']),sum(len(s['unserved'])+s['short'] for s in d['stages']),len(d['log']),d.get('failures')]))+'\n')
