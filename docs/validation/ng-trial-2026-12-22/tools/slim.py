#!/usr/bin/env python3
"""slim.py <scratch> <out> : each finished town's numbers (detail.py's row, the quarters, S8 against S9, per block [area m2, minor m, major m, depth, interior]) as one gzip JSON; towns already written are skipped."""
import sys,os,glob,json,gzip
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import detail as D
W,O=sys.argv[1:3]
for side,d in(('today','towns/today'),('new','rank1')):
    for f in sorted(glob.glob(f'{W}/{d}/*.json')):
        o=f'{O}/{side}-{os.path.basename(f)}.gz'
        if os.path.exists(o): continue
        try: j=json.load(open(f)); R=D.one(f)
        except Exception as e: print('skipped',f,e); continue
        B=[] if 'bad' in R else [[round(D.area(b['ring'])),*(round(x,1) for x in D.rect(b['ring'])),b.get('depthClass'),b.get('interior')] for b in j['doc']['blocks'] if len(b['ring'])>2]
        x={'row':{k:v for k,v in R.items() if k[0]!='_'},'cut':[round(x,1) for x in R.get('_cut',[])],'quarters':j.get('quarters'),'hausdorff':j.get('record',{}).get('hausdorff'),'blocks':B}
        with gzip.GzipFile(o,'wb',mtime=0) as g: g.write(json.dumps(x,separators=(',',':')).encode())
