"""python3 mk-gq.py <base hash of wip/wall-group-b> -> gq-create.json: M0-a-08 S7 beside the wall chain (J887, J890)"""
import json,sys
B=sys.argv[1]; assert len(B)==40
d=json.load(open('/home/user/maps-scratch/gq-shell.json',encoding='utf-8')); d['prompt']=d['prompt'].replace('{B}',B)
json.dump(d,open('/home/user/maps-scratch/gq-create.json','w',encoding='utf-8'),ensure_ascii=False,indent=1); print('ok',len(d['prompt'])); print(d['prompt'])
