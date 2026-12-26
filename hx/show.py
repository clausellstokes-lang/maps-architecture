import json,sys
R=json.load(open(sys.argv[1]))
for r in R:
    for w in r.get('why',[]):
        print(r['id'],[round(v) for v in w['at']],w['deg'],'dist/hw %.2f hw %.0f turnHw %.0f turn30 %.0f %s end %.0f retr %d'%(w['dist']/w['hw'],w['hw'],w['turnHw'],w['turn30'],'inner' if w['inner'] else 'OUTER',w['end'],r['uses'].count('retrace')))
print([ (r['id'],[(round(h[1]),round(h[2]),h[3]) for h in r['13l']]) for r in R if r.get('13l')])
print([ (r['id'],round(r['13mf']),r['uses'].count('retrace')) for r in R if r.get('13m')])
