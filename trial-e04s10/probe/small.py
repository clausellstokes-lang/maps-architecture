import json,glob,sys
S,A,B=sys.argv[1:4]
for f in sorted(glob.glob(S+'/*.json')):
    r=json.load(open(f)); x=r['vs'][A];y=r['vs'][B]; I=lambda v:sorted([w for w in v['rows'] if not w[6]],key=lambda w:w[2])
    a,b=I(x),I(y)
    if b[0][2]<a[0][2]:
        w=b[0]; print('##',r['name'],'band',x['band'],'nd',x['nd'],'in',len(a),len(b),'least',a[0][:4]+a[0][8:9],'->',w[:4]+w[8:])
        print('   merge gone',[m for m in x['merges'] if m[0]==w[0]],'into ended',[q[2] for q in x['rows'] if q[0] in [m[1] for m in x['merges'] if m[0]==w[0]]], 'sizes now',[(q[0],q[2],q[3]) for q in b if 'd%d'%q[0] in str(w[10:])],'next small',[q[2] for q in b[1:4]],'count/scrap merges',[m for m in y['merges'] if m[4] in('count','scrap')])
