"""python3 mk-gp.py <base hash of wip/plan-ladder-base> -> gp-create.json: M0-b-03 S12 on S11's build"""
import json,sys
B=sys.argv[1]; assert len(B)==40
d=json.load(open('/home/user/maps-scratch/gp-shell.json',encoding='utf-8'))
d['prompt']=d['prompt'].replace('{B}',B); json.dump(d,open('/home/user/maps-scratch/gp-create.json','w',encoding='utf-8'),ensure_ascii=False,indent=1); print('ok',len(d['prompt']))
