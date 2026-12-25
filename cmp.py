import json,glob,os
D='/home/user/maps-scratch/waves/build-M0-c-01-s11/'
for fam in sorted(os.listdir(D+'census-final')):
    if not os.path.isdir(D+'census-final/'+fam): continue
    same=0;diff=[];new=0
    for f in sorted(os.listdir(D+'census-final/'+fam)):
        a=json.load(open(D+'census-final/'+fam+'/'+f)); q=D+'census-after/'+fam+'/'+f
        if not os.path.exists(q): new+=1; continue
        b=json.load(open(q))
        x=json.dumps([a.get('digest'),a.get('slice')]); y=json.dumps([b.get('digest'),b.get('slice')])
        if x==y: same+=1
        else: diff.append((f, a.get('digest')==b.get('digest'), a.get('slice')==b.get('slice')))
    print(fam,'same',same,'new',new,'diff',len(diff),diff[:8])
