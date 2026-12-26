#!/usr/bin/env python3
"""setseat.py <own session id> "<the Co-Authored-By line of your own session>" : puts your id and your attribution line into the scripts and launch texts beside it. Run the copies in /home/user/maps-scratch, never the repository's."""
import glob,os,re,sys
me,who=sys.argv[1:3]; assert me.startswith('session_') and who.startswith('Co-Authored-By: ')
D=os.path.dirname(os.path.abspath(__file__)); assert not D.startswith('/home/user/maps-architecture'),'copy tools/session/seat/ to /home/user/maps-scratch and run it there'
n=0
for p in glob.glob(D+'/*.py')+glob.glob(D+'/*.sh')+glob.glob(D+'/*.json'):
    if p.endswith('/setseat.py'): continue
    t=open(p,encoding='utf-8').read(); u=re.sub(r'session_01FE9mEvMuSm9X13Ukybgpbt',me,t); u=re.sub(r'Co-Authored-By: [^<\n]*<noreply@anthropic\.com>',who,u)
    if u!=t: open(p,'w',encoding='utf-8').write(u); n+=1
print(n,'files changed in',D)
