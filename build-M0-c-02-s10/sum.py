import json,glob,sys
for f in sorted(glob.glob(sys.argv[1]+'/*.json')):
    r=json.load(open(f)); n=f.split('/')[-1][:-5]
    if 'refused' in r or 'bugs' in r: print(n,'REFUSED',r.get('refused'),r.get('bugs')); continue
    c=r['report']['course'] or {}
    b=[]
    if not c.get('laid'): b.append('FALLBACK '+str(c.get('why')))
    if c.get('furtherCrossings'): b.append('further %d'%c['furtherCrossings'])
    for i,g in enumerate(r['gates']):
        if g.get('off'): b.append('gate %d off'%i); continue
        if min(180-abs(g[k]) for k in('t5','t15','t70'))<100: b.append('floor g%d %s'%(i,g))
        if g['t70']>10: b.append('g%d out %.1f'%(i,g['t70']))
    for i,g in enumerate(r['water']):
        if g['t70']>10: b.append('w%d out %.1f'%(i,g['t70']))
    for k in r['corners']: b.append('corner %.0f bank %.0f'%(k['t'],k['bank'] or -1))
    for k in r['near']: b.append('near %.1f%s'%(k['d']/100,' ins' if k['inserted'] else ''))
    if r['toBorder']<1500: b.append('border %.2f'%(r['toBorder']/100))
    nd=r.get('nudge')
    if nd and (nd['beyond']/nd['all']>.01 or nd['worst']>500): b.append('nudge %.2f%% %.1fm'%(100*nd['beyond']/nd['all'],nd['worst']/100))
    if r.get('nudgeWhy'): b.append('nudgeWhy '+r['nudgeWhy'])
    held=[(h['at'][0],h['index'],h['why']) for h in c.get('held',[])]
    if b or '-v' in sys.argv: print(n,'turn %.2f'%r['turning'],'%dms'%r['ms'],b,held)
