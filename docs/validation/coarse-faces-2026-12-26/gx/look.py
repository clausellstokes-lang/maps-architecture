import json,glob,sys
D=sys.argv[1]
for f in sorted(glob.glob(D+'/*.json')):
    r=json.load(open(f)); v=r['vs']; b=v['0']; lim=sum(b['band'])*1e4+100
    for s in b['scraps']:
        if s['out']:
            k=[w for w in v['C']['rows'] if w[4:6]==s['at']]
            print('SCRAP',r['name'],s,'floor',b['band'][0],'C->',k[0][:4]+k[0][8:10] if k else ('strip' if any(x['at']==s['at'] for x in v['C']['scraps']) else 'MERGED'))
    for w in v['B']['rows']:
        if w[6] and w[2]>lim: print('BIG',r['name'],'band',b['band'],w[:10],'largest face',dict(map(tuple,b['bigFace'])).get(w[0]),[m for m in v['B']['merges'] if m[1]==w[0]])
    for w in b['rows']:
        if not w[6] and w[1] in('leftover','remainder') and w[2]<b['band'][0]*1e4: print('SMALLIN',r['name'],b['band'],w, 'nd',b['nd'],'in',sum(1 for q in b['rows'] if not q[6]))
