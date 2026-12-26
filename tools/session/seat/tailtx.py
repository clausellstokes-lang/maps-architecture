import json,sys
f,n,m=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
rows=[]
for l in open(f,encoding='utf-8'):
    try: d=json.loads(l)
    except: continue
    msg=d.get('message') or {}
    c=msg.get('content')
    if isinstance(c,str): rows.append((d.get('timestamp'),msg.get('role'),'str',c)); continue
    for x in c or []:
        if x.get('type')=='text': rows.append((d.get('timestamp'),msg.get('role'),'text',x['text']))
        elif x.get('type')=='tool_use': rows.append((d.get('timestamp'),msg.get('role'),'USE '+x['name'],json.dumps(x['input'],ensure_ascii=False)))
        elif x.get('type')=='tool_result':
            r=x.get('content')
            if isinstance(r,list): r=' '.join(y.get('text','') for y in r if isinstance(y,dict))
            rows.append((d.get('timestamp'),msg.get('role'),'RES',str(r)))
for t,ro,k,x in rows[-n:]:
    print(f'--- {t} {k}'); print(x[:m])
