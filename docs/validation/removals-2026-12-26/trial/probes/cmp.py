import json,sys,os
S='/home/user/maps-scratch/waves/trial-a06/towns'; k=sys.argv[1]
print('town | first root moved | roots equal | records, report, arena equal | verts | flagged | S8 s base / tree | all stages s base / tree')
for t in 'fusion-3 integrated-4 river-5 relief-60-2 integrated-1 relief-60-1 river-2 relief-60-3'.split():
    try: b,c=[json.loads(open(f'{S}/{x}/{t}.json').read().strip().split('\n')[-1]) for x in ('base',k)]
    except Exception as e: print(t,'-',type(e).__name__); continue
    m=[r for r in b['roots'] if b['roots'][r]!=c['roots'].get(r)]
    print(t,'|',m[0] if m else 'none','|',f"{len(b['roots'])-len(m)} of {len(b['roots'])}",'|',b['recs']==c['recs'],b['report']==c['report'],b['arenas']==c['arenas'],'|',b['arenas']['ground/0']['verts'],'|',b['arenas']['ground/0']['flagged'],c['arenas']['ground/0']['flagged'],'|',f"{b['ms']['S8']/1e3:.1f} / {c['ms']['S8']/1e3:.1f}",'|',f"{sum(b['ms'].values())/1e3:.1f} / {sum(c['ms'].values())/1e3:.1f}",'|',b['failed'],c['failed'], c.get('seats'))
