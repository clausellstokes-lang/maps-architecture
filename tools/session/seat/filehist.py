import json
R='/home/user/maps-architecture/docs/validation/'
d=json.load(open('/home/user/maps-scratch/history-check.json'))['result']
cell=lambda s:str(s).replace('|','/').replace('\n',' ').strip()
def table(rows): return ['| town or statement | after the check | what the pages say | page |','|---|---|---|---|']+[f"| {cell(c['name'])} | {cell(c['verdict'])} | {cell(c.get('note',''))} | {cell(c.get('url',''))} |" for c in rows]
w=d['walls']['v']
o=['# Where an older and a later wall meet the same river (history check of 2026-12-25)','',
 'Asked by the managing session for ruling J897 (two walls of one town that come near each other share one line). Two readers: the first collected towns, the second opened every page again, corrected and counted; nothing here rests on memory. Quotes are single phrases with their page.','',
 '## The answer','',w['answer'].replace('  ','\n\n'),'','## The counts','',w['counts'],'','## The rule in the words history allows','',w['rule'],'','## Must not be said','']+['- '+cell(x) for x in w['mustNotSay']]+['','## Town by town','']+table(w['checked'])
open(R+'walls-at-rivers-2026-12-25/shared-walls.md','w',encoding='utf-8').write('\n'.join(o)+'\n')
p=d['patches']['v']
o=['# Loose groups of houses outside a wall (history check of 2026-12-25)','',
 'Asked by the managing session for ruling J897 (a third kind of land outside the wall beside the suburbs at the gates and the rows along the wall). Two readers: the first collected places, the second opened every page again and corrected.','',
 '## The answer','',p['answer'].replace('  ','\n\n'),'','## What the map may take from it (a proposal; the ruling stands in J897)','']+['- '+cell(x) for x in p['proposal']]+['','## Must not be said','']+['- '+cell(x) for x in p['mustNotSay']]+['','## Not found','']+['- '+cell(x) for x in d['patches']['data'].get('notFound',[])]+['','## Place by place','']+table(p['checked'])
open(R+'outside-the-walls-2026-12-23/loose-groups.md','w',encoding='utf-8').write('\n'.join(o)+'\n')
