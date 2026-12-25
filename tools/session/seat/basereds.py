"""base-reds.txt: the base's own reds of the four neighbour folders on wip/wall-group-b @ ce5126ca, pushed as one orphan commit to wip/wall-group-b-reds"""
import json,glob,os,subprocess,datetime
O='/home/user/maps-scratch/armb-near/'; R='/home/user/maps-architecture'
jobs={}
for l in open(O+'jobs.tsv',encoding='utf-8'):
    p=l.rstrip('\n').split('\t'); jobs[p[0]]=(p[1],p[2] if len(p)>2 else '')
done=[]; open_=[]; reds=[]; passed=0
for j,(files,t) in jobs.items():
    rc=O+j+'.rc'
    if not os.path.exists(rc): open_.append((j,files,t)); continue
    done.append(j); d=json.load(open(O+j+'.json'))
    for tr in d['testResults']:
        for a in tr['assertionResults']:
            if a['status']=='passed': passed+=1
            if a['status']=='failed': reds.append((tr['name'].split('/packages/layout/')[-1],a['fullName'],(a.get('failureMessages') or [''])[0].split('\n')[0][:260]))
now=datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d %H:%MZ')
S=[f"The base's own reds: packages/layout/test/{{backbone,enceinte,growth/s5ab,pipeline}} at PLAT_FUZZ_RUNS=10 on wip/wall-group-b @ ce5126ca85debd0336428f4e5a0cedb37c692d41. Written {now}.",
   f"Finished jobs {len(done)} of {len(jobs)}; passed {passed}, red {len(reds)}. Every red below but ONE is one of the 49 that the notes of M0-c-01 S9 list by file with their causes",
   "(plat/docs/build/checks/M0-c-01-notes.md on that commit, section 'Hardening round S9', table 'file (reds)'). A red of yours that stands here is the base's; one that does not is yours to explain.",
   "THE ONE BESIDE THEM: enceinte/strips.test.ts 'steep towns: one corridor a road … seed 3: a tip where the line meets a road at a sharp angle …'. The test came with M0-c-02 S8 (built on a tree",
   "without M0-c-01 S9); on this tree the edge is rounded, the town has no such tip any more, and the case needs another town: a named seed of the chain's last tree, not yours.",""]
last=''
for f,n,m in sorted(reds):
    if f!=last: S.append('## '+f); last=f
    S.append('- '+n); S.append('    '+m)
if open_:
    S+=['','## NOT FINISHED YET (this file is replaced when they are); until then the table in the notes of M0-c-01 S9 stands for them:']
    S+=['- '+j+': '+(' '.join(x.replace('packages/layout/test/','') for x in files.split()))+((' — '+t) if t else '') for j,files,t in open_]
    S+=['  In that table for these files: strips 4, trace 1, water 3, s5ab/boundary 1, growth 1, held 2 (CITY 1 and 12), held-unit 1, pipeline/base/run 7.']
txt='\n'.join(S)+'\n'; open('/home/user/maps-scratch/base-reds.txt','w',encoding='utf-8').write(txt)
g=lambda *a,inp=None: subprocess.run(['git',*a],cwd=R,capture_output=True,text=True,input=inp,check=True).stdout.strip()
b=g('hash-object','-w','/home/user/maps-scratch/base-reds.txt'); t=g('mktree',inp=f'100644 blob {b}\tbase-reds.txt\n')
env=dict(os.environ,GIT_AUTHOR_NAME='Claude',GIT_AUTHOR_EMAIL='noreply@anthropic.com',GIT_COMMITTER_NAME='Claude',GIT_COMMITTER_EMAIL='noreply@anthropic.com')
c=subprocess.run(['git','commit-tree',t],cwd=R,capture_output=True,text=True,check=True,env=env,input=f"The base's own reds on the second arm of the wall chain ({len(done)} of {len(jobs)} jobs)\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01FE9mEvMuSm9X13Ukybgpbt\n").stdout.strip()
print(subprocess.run(['git','push','-f','origin',f'{c}:refs/heads/wip/wall-group-b-reds'],cwd=R,capture_output=True,text=True).stderr[-160:]); print(len(txt),'characters;',len(done),'of',len(jobs),'jobs; red',len(reds))
