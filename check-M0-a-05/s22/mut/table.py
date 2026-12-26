import json,os,subprocess
D='/home/user/maps-scratch/waves/check-M0-a-05/s22'
ids=subprocess.run(['python3',D+'/mut/mut.py','--list'],capture_output=True,text=True).stdout.split()
def reds(path):
    out=[]
    try:
        r=json.load(open(path))
        for t in r['testResults']:
            fa=[a['title'][:100] for a in t['assertionResults'] if a['status']=='failed']
            if fa: out.append(os.path.basename(t['name'])+': '+str(len(fa))+' red, first: '+fa[0])
            elif t['status']!='passed': out.append(os.path.basename(t['name'])+': the file failed')
    except Exception as e: out.append('no report ('+type(e).__name__+')')
    return out
for i in ids:
    what=subprocess.run(['python3',D+'/mut/mut.py','--what',i],capture_output=True,text=True).stdout.strip()
    try: rc=open(f'{D}/mut/{i}.rc').read().strip()
    except Exception: print(i,'NOT RUN |',what); continue
    line=f"{i} {{}} | {what} | ".format({'0':'SURVIVED','1':'KILLED','124':'HUNG (timeout; killed)'}.get(rc,'rc '+rc))+' ; '.join(reds(f'{D}/mut/{i}.json'))
    for more in ('full','wide'):
        if os.path.exists(f'{D}/mut/{i}.{more}.rc'):
            rc2=open(f'{D}/mut/{i}.{more}.rc').read().strip()
            line+=f" || {more}: "+{'0':'STILL ALIVE','1':'KILLED','124':'HUNG'}.get(rc2,'rc '+rc2)+' '+' ; '.join(reds(f'{D}/mut/{i}.{more}.json'))
    print(line)
