import json
S='/home/user/maps-scratch/waves/build-e04s9/census/'
for n in ['flat_9_','flat_2_','relief60_64_rings_drawn_','relief60_78_rings_drawn_','relief60_70_rings_drawn_','relief3000_13_rings_drawn_','relief3000_14_rings_drawn_','river_5_area_400_','river_22_test_1_','relief60_2_test_1_','river_2_area_240_','river_6_area_240_','relief60_10_','flat_50_','flat_56_']:
    import glob,os
    f=S+n+'.json'
    if not os.path.exists(f): f=(glob.glob(S+n+'*.json') or [None])[0]
    if not f: print(n,'?'); continue
    r=json.load(open(f)); o=[]
    for v in ['0','A','B','F','D','ABFD']:
        x=r['vs'][v]; ins=[q for q in x['rows'] if not q[6]]; out=[q for q in x['rows'] if q[6]]
        o.append('%s in %d out %d mostout %.1f leastin %d parted %d'%(v,len(ins),len(out),max([q[2] for q in out] or [0])/1e4,min(q[2] for q in ins),sum(q[0]>1 for q in x['rings'])))
    print(r['name'],'nd',x['nd'],'bound %.1f'%sum(x['band'])); print('   '+' | '.join(o))
