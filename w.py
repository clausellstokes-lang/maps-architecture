import json,re,collections,sys
for w in ['base','tree']:
    try: j=json.load(open('/home/user/maps-scratch/waves/build-M0-c-01-s11/t/'+sys.argv[1]+'-'+w+'.json'))
    except Exception as e: print(w,e); continue
    print(w,j['numPassedTests'],j['numFailedTests'])
    c=collections.defaultdict(list)
    for t in j['testResults']:
        for a in t['assertionResults']:
            if a['status']=='failed':
                m=re.match(r'seed (\d+): (.*)',a['title'])
                c[(m[2] if m else a['title'])[:70]].append((m and int(m[1]),(a['failureMessages'] or [''])[0].split('\n')[0][16:110]))
    for k,v in c.items(): print('  ',k,len(v)); [print('        ',x) for x in v]
