import sys,glob; sys.path.insert(0,'/home/user/maps-architecture/tools/session/towns')
from multiprocessing import Pool; import blocks,collections
if __name__=='__main__':
    fs=sorted(glob.glob('/home/user/maps-scratch/rawB/*.jsonl'))
    with Pool(3) as p: P=[x for l in p.imap_unordered(blocks.town,fs,8) if l for x in (l if isinstance(l,list) else l[0] if isinstance(l,tuple) else l['places'])]
    c=sorted((x for x in P if x['what']=='court' and x['m2']>5000),key=lambda x:-x['m2'])
    o='/home/user/maps-architecture/docs/validation/whole-towns-2026-12-26/pieces-no-cut-over-5000.tsv'
    with open(o,'w') as f:
        f.write('town\tx_m\ty_m\tm2\trecord\tquarter\tplace\tform\twide_m\tlong_m\n')
        for x in c: f.write('\t'.join(str(v) for v in (x['town'],x['x'],x['y'],round(x['m2']),x['how'],x['kind'],x['cause'],x['form'],x['wide'],x['long']))+'\n')
    print(len(c),sum(x['m2'] for x in c)/1e4,collections.Counter(x['how'] for x in c),collections.Counter(x['form'] for x in c),len({x['town'] for x in c}),sum(x['m2']>7000 for x in c))
