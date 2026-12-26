"""python3 loops.py <raw>…: later roads that end on a standing one, and those that come back to the way they left"""
import json,glob,math,os,sys
for r in sys.argv[1:]:
    n=0;same=[];t=0
    for f in glob.glob(r+'/*.jsonl'):
        d=json.loads(open(f).readlines()[-1]); t+=1; J={j['id']:j for j in d['junctions']}
        for w,x in zip(d['net'],d['netx']):
            if w['c']!='primary' or w['s']<2 or x['to']['kind']!='junction': continue
            n+=1; a=set(J.get(x['to']['id'],{}).get('ways',[]))&set(J.get(x['from'].get('id'),{}).get('ways',[]))-{x['id']}
            if a: same.append((round(sum(math.dist(p,q) for p,q in zip(w['pts'],w['pts'][1:]))/100),os.path.basename(f)[:-6],x['id'],w['s']))
    print(r,'towns',t,'ending on a road',n,'on the way they left',len(same),sorted(same)[:10])
