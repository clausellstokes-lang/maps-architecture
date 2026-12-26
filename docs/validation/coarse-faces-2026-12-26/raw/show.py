import json,glob,sys
D=sys.argv[1]; n=0; km=0; left=0; laid=0
for f in sorted(glob.glob(D+'/*.json')):
    d=json.load(open(f))
    if 'error' in d: print(d['name'],d['error']); continue
    lim=sum(d.get('band',[0,0])); q=[x for x in d.get('faces',[]) if x['inside'] and x['ha']>lim+.005]; n+=len(q)
    if '-q' in sys.argv and not q: 
        for c in d.get('cut',[]): laid+=len(c['laid']); km+=sum(l['lengthCm'] for l in c['laid'])/1e5
        continue
    print(d['name'],d['bugs'],'lim %.1f'%lim,'LEFT OVER',[x['ha'] for x in q],'inside faces >top',[x['ha'] for x in d['faces'] if x['inside']])
    for c in d.get('cut',[]):
        for l in c['laid']:
            laid+=1; km+=l['lengthCm']/1e5
            if l['how']!='join' or '-j' in sys.argv: print('   ',l['how'],l['way'],round(l['lengthCm']/100),l['ends'],l['meets'],[round(x/1e8,1) for x in l.get('parts',[])],l['from'],l['to'])
        for l in c['left']: left+=1; print('   LEFT',l['face'],round(l['areaCm2']/1e8,1),l['refused'])
        if c['refused']: print('   refused',c['refused'])
print('faces over',n,'laid',laid,'km %.2f'%km)
