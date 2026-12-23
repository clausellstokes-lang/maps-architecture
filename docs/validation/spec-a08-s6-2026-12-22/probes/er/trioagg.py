import json,glob
from collections import defaultdict
S=['base','one','area','maj16','fin','q34','all','all4','neigh']
D=[json.load(open(f)) for f in sorted(glob.glob('/home/user/maps-scratch/trio/*.json'))]
print('refused per op/seed',{(d['op'],d['seed']):d['base']['refused'] for d in D if d['base']['refused']})
for grp in ('buffer','offsetFace','booleans','insetRing','ALL'):
    dd=[d for d in D if grp=='ALL' or d['op']==grp or (grp=='booleans' and d['op'] in('union','intersection','difference','xor'))]
    print('==',grp,'cases',sum(d['runs'] for d in dd),'overlays',sum(d['agg']['base']['overlays'] for d in dd))
    for s in S:
        t=lambda k:sum(d['agg'][s][k] for d in dd); c=[d['cmp'][s] for d in dd] if s!='base' else []
        fails=[x for y in c for x in y['fails']]
        print(f"{s:6} wrong {t('wrong')} (≥90% {t('wrong90')}) harm {t('harm')} misfit {t('mis')/1e4:.1f} m² moves {t('moves')} flips {t('flips')} width≤{max(d['agg'][s]['maxW'] for d in dd)} ms {t('ms'):.0f} of {sum(d['ovMs'] for d in dd)} holed {t('holed')} noear {t('noear')} | results changed {sum(y['changed'] for y in c)} unattracted {sum(y['unattrChanged'] for y in c)} newRefusals {sum(len(y['refusedNew']) for y in c)} judgeFails {len(fails)} (base failed too {sum(1 for f in fails if f[1])})")
        if s in('maj16','fin','all','q34','one') and grp!='ALL':
            for f in fails[:2]: print('     ',str(f)[:260])
