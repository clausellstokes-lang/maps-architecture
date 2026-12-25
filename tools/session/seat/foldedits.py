"""foldedits.py <round.json> <edits.json> [<edits.json> ...] [--write] [--out FILE]: folds a reader's exact edits (place, old, new) into a round file; each old text must stand exactly once."""
import json,sys,re
a=[x for x in sys.argv[1:] if not x.startswith('--')]; out=None
if '--out' in sys.argv: out=sys.argv[sys.argv.index('--out')+1]; a.remove(out)
rf=a[0]; raw=open(rf,encoding='utf-8').read(); rd=json.loads(raw); bad=[]; n=0
for ef in a[1:]:
    e=json.load(open(ef,encoding='utf-8')); e=e if isinstance(e,list) else e.get('edits')
    for x in e:
        pl=x.get('place') or x.get('field'); m=re.fullmatch(r'lines\[(\d+)\]\.(\w+)',pl)
        if m: o,k=rd['lines'][int(m[1])],m[2]
        else: o,k=rd,pl
        c=o[k].count(x['old']); n+=1
        if c==1: o[k]=o[k].replace(x['old'],x['new'])
        else: bad.append((ef.split('/')[-1],pl,c,x['old'][:80]))
print(n,'edits; not exactly once:',len(bad)); [print('  ',b) for b in bad]
s=json.dumps(rd,ensure_ascii=False,indent=1)+('\n' if raw.endswith('\n') else '')
if out: open(out,'w',encoding='utf-8').write(s); print('out',out)
if '--write' in sys.argv and not bad: open(rf,'w',encoding='utf-8').write(s); print('written',rf)
