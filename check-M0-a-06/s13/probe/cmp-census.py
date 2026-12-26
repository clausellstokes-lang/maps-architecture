#!/usr/bin/env python3
# The refusal census of the six families, base beside tree (probe/out/census-{base,tree}-<part>.json).
import json, collections
D='/home/user/maps-scratch/waves/check-M0-a-06/s13'
tot=collections.Counter()
print('| family | batches | refused base | refused tree | codes base | codes tree | throws b/t | invalid b/t | dirty b/t | demoting b/t | refusals only on one side |')
print('|---|---|---|---|---|---|---|---|---|---|---|')
extra=[]
for part in range(6):
    try: b=json.load(open(f'{D}/probe/out/census-base-{part}.json')); t=json.load(open(f'{D}/probe/out/census-tree-{part}.json'))
    except Exception as e: print('| part',part,'PENDING',e,'|'); continue
    key=lambda l: ' '.join(l.split(' ')[:1])
    sb=set(b['list']); st=set(t['list'])
    onlyb=sorted(sb-st); onlyt=sorted(st-sb)
    cs=lambda c: ', '.join(f'{k} {v}' for k,v in sorted(c.items()))
    print(f"| {b['name']} | {b['batches']} / {t['batches']} | {b['refused']} | {t['refused']} | {cs(b['codes'])} | {cs(t['codes'])} | {b['throws']}/{t['throws']} | {b['invalid']}/{t['invalid']} | {b['dirty']}/{t['dirty']} | {b['demoting']}/{t['demoting']} | base {len(onlyb)}, tree {len(onlyt)} |")
    for k in ('batches','refused','throws','invalid','dirty'): tot['b'+k]+=b[k]; tot['t'+k]+=t[k]
    for x in onlyb[:6]: extra.append(f"  {b['name']} only base: {x}")
    for x in onlyt[:6]: extra.append(f"  {t['name']} only tree: {x}")
    db=collections.Counter(b['details']); dt=collections.Counter(t['details'])
    for k in sorted(set(db)|set(dt)):
        if db[k]!=dt[k]: extra.append(f"  {b['name']} detail class '{k}': base {db[k]}, tree {dt[k]}")
print('TOTAL', dict(tot))
print('\n'.join(extra))
