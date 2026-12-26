"""The known reds of a near run (tools/session/near.sh): python3 reds.py <results folder> <out file> <tree> ["<which folders, strength, seed>"] [<date>] (one line a red)"""
import json,glob,sys,re,os,datetime
O,out,tree=sys.argv[1:4]
what=sys.argv[4] if len(sys.argv)>4 else 'folders and strength not told'
day=sys.argv[5] if len(sys.argv)>5 else datetime.date.today().isoformat()
R=[];n=p=f=files=0;bad=[]
for j in sorted(glob.glob(O+'/*.json')):
    d=json.load(open(j))
    for t in d['testResults']:
        files+=1
        name=re.sub(r'^.*?/plat/packages/','',t['name'])
        if t.get('message') and not t['assertionResults']: bad.append((name,t['message'].split('\n')[0][:200]))
        for a in t['assertionResults']:
            n+=1; p+=a['status']=='passed'
            if a['status']=='failed':
                f+=1; m=(a.get('failureMessages') or [''])[0]
                first=re.sub(r'\x1b\[[0-9;]*m','',m).split('\n')[0]; first=re.sub(r'\s+',' ',first)[:230]
                q=re.search(re.escape(os.path.basename(name))+r':(\d+):\d+',m)
                R.append((name,a['fullName'],first,q.group(1) if q else (a.get('location') or {}).get('line','?')))
print('files',files,'tests',n,'passed',p,'failed',f,'files that did not run',bad)
R.sort()
import collections
C=collections.Counter(r[0] for r in R)
head=[f"# The known red tests of {tree} made on {day}",
f"# Run: {what}.",
f"# {files} files, {n} tests, {p} passed, {f} failed. One line a red: file | title | what failed | line of the test.",
"# A red of a round on this base that stands here with the same words is not the round's; one that is new, or whose words changed, is.",
"# By file: "+', '.join(f"{k.replace('layout/test/','')} {v}" for k,v in sorted(C.items())),""]
open(out,'w',encoding='utf-8').write('\n'.join(head)+'\n'.join(' | '.join(str(x).replace('|','/') for x in r) for r in R)+'\n')
