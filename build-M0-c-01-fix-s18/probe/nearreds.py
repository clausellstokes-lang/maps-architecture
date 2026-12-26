import json,glob,re,sys
D=sys.argv[1]
base={}
for l in open('/home/user/maps-architecture/docs/validation/ribbon-switch-2026-12-25/reds-j2-final.txt'):
    if l.startswith('#') or '|' not in l: continue
    c=[x.strip() for x in l.split('|')]; base[(c[0],re.sub(r'\s+',' ',c[1]))]=c[2:]
seen=set(); n=0; same=0; files=set()
for f in sorted(glob.glob(D+'/*.json')):
    r=json.load(open(f))
    for t in r['testResults']:
        name='layout/'+t['name'].split('/packages/layout/')[1]; files.add(name)
        if t['status']!='passed' and not t['assertionResults']: print('FILE',name,str(t.get('message'))[:200])
        for a in t['assertionResults']:
            if a['status']!='failed': continue
            k=(name,re.sub(r'\s+',' ',a['fullName'])); seen.add(k); n+=1; msg=re.sub(r'\s+',' ',(a['failureMessages'] or [''])[0])[:230]
            if k in base:
                same+=1
                w=base[k][0] if base[k] else ''
                if '-v' in sys.argv and msg[:60] not in w and w[:60] not in msg: print('WORDS',k[0].split('/test/')[1],'|',k[1][:140],'|| base:',w[:120],'|| now:',msg[:120])
            else: print('NEW',k[0].split('/test/')[1],'|',k[1][:230],'||',msg)
print('files',len(files),'reds',n,'of them base',same,'base reds of these files now green',len([k for k in base if k[0] in files and k not in seen]))
