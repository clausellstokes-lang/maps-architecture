#!/usr/bin/env python3
"""Merges M1-index.json and work/*.json into M1-work.json (one object per item, in wave order), the file that moves to
plat/docs/build/ at M0's close. The index wins on every field it holds. Run after any change; validate.py --full first."""
import json, os
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
ix = json.load(open(F + 'M1-index.json'))
X = {x['id']: x for g in ix['groups'] for x in json.load(open(f'{F}work/{g}.json'))['items']}
items = [{**i, **{k: v for k, v in X[i['id']].items() if k not in i}} for i in sorted(ix['items'], key=lambda i: i['wave'])]
out = dict(file='plat/docs/build/M1-work.json', written='2026-12-22 (child FB; docs/build-prep/M1)', authority='this file where it and M1.md differ',
           itemCount=len(items), waves=ix['waves'], groups=ix['groups'], contracts=ix['contracts'], firstGolden=ix['firstGolden'], ruledOut=ix['ruledOut'], items=items)
json.dump(out, open(F + 'M1-work.json', 'w'), indent=1, ensure_ascii=False); print(len(items), 'items')
