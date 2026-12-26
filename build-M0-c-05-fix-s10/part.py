import json,os,math
B='/home/user/maps-scratch/waves/build-M0-c-05-fix-s10/'
exec(open(B+'ana.py').read().split('A,B=sys.argv')[0].replace('import json,math,os,sys','import json,math,os,sys'))
S=B
n=mv=0; ref=[{},{}]
for f in sorted(os.listdir(S+'c-tb')):
    if not f.endswith('.json'): continue
    n+=1
    a,b=(json.load(open(S+f'c-{m}/{f}')) for m in ('ta','tb'))
    if os.path.exists(S+'c-base/'+f): assert json.load(open(S+'c-base/'+f))['s5']==a['s5'] and json.load(open(S+'c-town/'+f))['s5']==b['s5'],f
    for i,x in enumerate((a,b)):
        if 'error' in x: print(f,x['error']); continue
        fam=f.split('-')[0]; r=ref[i].setdefault(fam,[0,0,0,0]); r[0]+=1
        r[1]+=sum(sum(v for v in e.values()) for l in (x['refused'][0],x['refused'][2],x['refused'][3]) for e in l if e)+sum(1 for q in x['refused'][1] if q)
        r[2]+=sum((g or {}).get('W_END_UNMARKED',0) for g in x['intermediates'])
        r[3]+=sum(1 for g in x['rungs'] for q in g if q.startswith('reject'))
    ta,tb=([json.loads(l) for l in open(S+f'c-{m}/{f}'.replace('.json','.trace')) if l.strip()] for m in ('ta','tb'))
    signs=[q for q in tb if q[8]],[q for q in ta if q[8]]
    if a['s5']==b['s5']:
        assert [q[:8] for q in ta]==[q[:8] for q in tb],f
        if signs[0] or signs[1]: print(f,'as before, though signed:',[(q[8],q[7][:60]) for q in signs[0]+signs[1]])
        continue
    mv+=1
    i=next(i for i,(p,q) in enumerate(zip(ta,tb)) if p[:8]!=q[:8])
    p,q=ta[i],tb[i]
    assert p[:7]==q[:7]
    # the street: by its proposal's points
    vp,vq=json.loads(p[7]),json.loads(q[7])
    at=f'{p[3]},{p[4]}'
    w=[(s[0]) for g in a['streets'] for s in g if at in s[5].split()],[(s[0]) for g in b['streets'] for s in g if at in s[5].split()]
    sh=lambda v:(v.get('why') or f"{v['ends']} {v['via']} {v['meets']} to {v['to']['x']},{v['to']['y']} x {[ (c['way'],c['at']['x'],c['at']['y']) for c in v['crossings']]}")
    print(f[:-5],'step',i,p[1],'steps',p[2],'at',at,'L',round(p[6]),'way',w,'| base',p[8] or '-',sh(vp),'| tree',q[8] or '-',sh(vq),'| signs base',len(signs[1]),'tree',len(signs[0]), a.get('roots',{}).get('S5','')[:8],b.get('roots',{}).get('S5','')[:8], 'S1-4 equal' if a.get('roots',{}).get('S4')==b.get('roots',{}).get('S4') else 'S4 DIFFERS')
print(n,'runs',mv,'move',ref)
