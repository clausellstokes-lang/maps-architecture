import json,glob,os
D='/home/user/maps-scratch/waves/trial-e04s9/'; dg=lambda x:(x['dig'],x['arena'])
ok=bad=twice=0; un=0
for f in sorted(glob.glob(D+'verify3/*.json')):
    r=json.load(open(f)); c=json.load(open(D+'census2/'+os.path.basename(f))); v=c['vs']; n=r['vs']
    twice+=dg(n['0'])==dg(n["0'"])
    exp=v['ABED'] if dg(v['E'])==dg(v['F']) else v['0']
    un+=dg(n['0'])==dg(v['0'])
    if dg(n['0'])==dg(exp): ok+=1
    else: bad+=1; print('DIFF',r['name'],[k for k in 'ABDEF' if dg(v[k])!=dg(v['0'])])
print('towns',ok+bad,'as the switches said',ok,'other',bad,'two runs one digest',twice,'byte-identical to the base',un)
