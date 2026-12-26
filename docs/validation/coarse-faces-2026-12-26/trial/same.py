"""same.py: the 'before' of both.ts against (1) the census of the base's own tree, (2) S11's store t-final"""
import json,glob,os
T='/home/user/maps-scratch/waves/trial-s12/'; S='/home/user/maps-scratch/waves/trial-s11/t-final/'
a=b=0; bad=[]; c=e=0; bad2=[]
for f in glob.glob(T+'both/*.json'):
    d=json.load(open(f)); r=d['before']['record']; g=T+'base/'+os.path.basename(f)
    if os.path.exists(g):
        x=json.load(open(g)); a+=1; b+=x.get('record')==r; bad+=[d['name']] if x.get('record')!=r else []
    n=d['name'].replace('relief60','relief').split()
    if len(n)==2 and os.path.exists(S+f'{n[0]}-{n[1]}.json'):
        x=json.load(open(S+f'{n[0]}-{n[1]}.json')); c+=1; q=x.get('record')==r or x['lines']==(d['before'].get('lines') or d['lines']); e+=q; bad2+=[] if q else [d['name']]
print('base tree',a,'same',b,bad,'| S11 t-final',c,'same',e,bad2)
