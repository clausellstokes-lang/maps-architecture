"""addchild.py <letter> <session> <branch> <created> <round text> <lanes, comma> [<create.json>] : a new child into live.json (running, no state key) and its launch input into the scratch creates-all.json (tools/session/seat/ keeps a selection of patterns only)"""
import json,sys,shutil,os
L,S,B,C,R,K=sys.argv[1:7]; p='/home/user/maps-architecture/workflows/lane-prompts/session-seats/children/live.json'
d=json.load(open(p,encoding='utf-8')); assert not [c for c in d['children'] if c['letter']==L],L
d['children'].append({'letter':L,'session':S,'branch':B,'created':C,'round':R,'lanes':K.split(',')}); open(p,'w',encoding='utf-8').write(json.dumps(d,ensure_ascii=False,indent=1))
if len(sys.argv)>7:
    a='/home/user/maps-scratch/creates-all.json'; raw=open(a,encoding='utf-8').read(); x=json.loads(raw); x.append([C,json.load(open(sys.argv[7],encoding='utf-8'))]); open(a,'w',encoding='utf-8').write(json.dumps(x,ensure_ascii=False,indent=1)); print('launches',len(x))
print('children',len(d['children']))
