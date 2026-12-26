#!/usr/bin/env python3
"""Copies the five shared fields (owns, restates, takesOver, dependsOn, waitsFor) from M1-index.json into work/<group>.json and
makes an empty item there for every index item that has none. The index is the authority: change a shared field there, then run this.
A work item carries a shared field exactly when its index item does. No other field of a written item is touched.
--check writes nothing: it prints one line per difference and exits 1 if there is one. A title that differs is only a note, because
the writer of the work file changes it. validate.py --full stays red for a new empty item until its text is written."""
import json, os, sys
from collections import Counter
F = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHARED = ('owns', 'restates', 'takesOver', 'dependsOn', 'waitsFor')
name = lambda v: f"{v['path']} from {v['from']}" if isinstance(v, dict) else v

def copy_fields(x, i):
    """x: the work item, changed in place; i: its index item. One line per field that differed."""
    said = []
    for f in SHARED:
        if (f in x) == (f in i) and x.get(f) == i.get(f): continue
        new, old = i.get(f, []), x.get(f, [])
        diff = [f'+{name(v)}' for v in new if v not in old] + [f'-{name(v)}' for v in old if v not in new]
        said.append(f"{i['id']}: {f} {', '.join(diff) or 'in another order, or an empty list on one side only'}")
        if f in i: x[f] = json.loads(json.dumps(i[f]))
        else: del x[f]
    return said

def empty_item(i, neighbours):
    """the keys that most items of the file carry, each with the empty value of its kind"""
    keys = Counter(tuple(k for k in x if k not in ('owns', 'restates', 'takesOver')) for x in neighbours).most_common(1)[0][0]
    x = {k: type(next(n[k] for n in neighbours if k in n))() for k in keys}
    x['id'], x['title'] = i['id'], i['title']
    copy_fields(x, i)
    return x

def sync(ix, files):
    """files: {group: the content of work/<group>.json}, changed in place. Returns what differed, what this tool cannot repair, the notes."""
    differs, stuck, notes, by = [], [], [], {i['id']: i for i in ix['items']}
    for g, d in files.items():
        items, seen = d['items'], set()
        for x in items:
            i = by.get(x['id'])
            if i is None or i['group'] != g or x['id'] in seen:
                stuck.append(f"{x['id']} in work/{g}.json: " + ('not in the index' if i is None else f"the index has it in the group {i['group']}" if i['group'] != g else 'written twice')); continue
            seen.add(x['id'])
            differs += copy_fields(x, i)
            if x.get('title') != i['title']: notes.append(f"{x['id']}: the title in work/{g}.json differs from the index")
        before = None  # a new item stands after the item that comes before it in the index
        for i in (i for i in ix['items'] if i['group'] == g):
            if i['id'] not in seen:
                at = next((k + 1 for k, x in enumerate(items) if x['id'] == before), 0)
                items.insert(at, empty_item(i, items)); differs.append(f"{i['id']}: no item in work/{g}.json")
            before = i['id']
    return differs, stuck, notes

if __name__ == '__main__':
    ix = json.load(open(F + '/M1-index.json'))
    text = {g: open(f'{F}/work/{g}.json').read() for g in ix['groups']}
    files = {g: json.loads(t) for g, t in text.items()}
    differs, stuck, notes = sync(ix, files)
    check = '--check' in sys.argv
    for l in differs: print('DIFFERS' if check else 'written', l)
    for l in stuck: print('REPAIR BY HAND', l)
    for l in notes: print('note', l)
    if not check:
        for g, d in files.items():
            out = json.dumps(d, indent=1, ensure_ascii=False)
            if out != text[g]: open(f'{F}/work/{g}.json', 'w').write(out)
    print(f"{len(differs)} {'differences' if check else 'differences written'}, {len(stuck)} to repair by hand, {len(notes)} titles to change")
    sys.exit(1 if stuck or (check and differs) else 0)
