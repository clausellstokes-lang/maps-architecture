#!/usr/bin/env python3
"""Check, and with --write apply, lists of exact text replacements to the design documents (the form of amendments w: J421).

usage: apply_fragments.py <fragments.json> […] [--root DIR] [--out DIR] [--write] [--only ID …]

A list is a JSON array of {"id", "file", "old", "new", "why"}; `file` is relative to the root (default: this repository). In list order, each
`old` must occur exactly ONCE in its file as it stands at that moment, and must differ from `new`. The lists are applied to copies in memory;
then every step is undone in reverse and must give back the file byte for byte.
  --out DIR   writes the patched copies there (for a reader)
  --write     writes them to the root; only when every fragment of every list passed
Exit 1 with one line per failure."""
import json, os, sys

R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def main():
    a, lists, only, opt = sys.argv[1:], [], [], {'--root': R, '--out': None}
    write = False
    i = 0
    while i < len(a):
        if a[i] in opt:
            opt[a[i]] = a[i + 1]; i += 2
        elif a[i] == '--write':
            write = True; i += 1
        elif a[i] == '--only':
            only = a[i + 1:]; break
        else:
            lists.append(a[i]); i += 1
    root, now, first, bad, done = opt['--root'], {}, {}, [], []
    seen = set()
    for path in lists:
        for f in json.load(open(path, encoding='utf-8')):
            if only and f['id'] not in only:
                continue
            tag = f"{os.path.basename(path)} {f.get('id')}"
            miss = [k for k in ('id', 'file', 'old', 'new') if not isinstance(f.get(k), str)]
            if miss:
                bad.append(f'{tag}: missing {miss}'); continue
            if f['id'] in seen:
                bad.append(f'{tag}: the id is used twice')
            seen.add(f['id'])
            p = f['file']
            if p not in now:
                full = os.path.join(root, p)
                if not os.path.isfile(full):
                    bad.append(f'{tag}: no file {p}'); continue
                now[p] = first[p] = open(full, encoding='utf-8', newline='').read()
            n = now[p].count(f['old']) if f['old'] else 0
            if n != 1:
                bad.append(f'{tag}: old text found {n} times in {p}'); continue
            if f['old'] == f['new']:
                bad.append(f'{tag}: old and new are the same'); continue
            at = now[p].index(f['old'])
            now[p] = now[p][:at] + f['new'] + now[p][at + len(f['old']):]
            done.append((p, at, f['old'], f['new'], f['id']))
    back = dict(now)
    for p, at, old, new, i_ in reversed(done):
        if back[p][at:at + len(new)] != new:
            bad.append(f'{i_}: cannot be undone'); break
        back[p] = back[p][:at] + old + back[p][at + len(new):]
    if not bad and back != first:
        bad.append('undoing every step does not give the files back')
    for b in bad:
        print('FAIL', b)
    print(f"{len(done)} fragment(s) in {len(first)} file(s), {len(bad)} failure(s)")
    if opt['--out']:
        for p, t in now.items():
            q = os.path.join(opt['--out'], p); os.makedirs(os.path.dirname(q), exist_ok=True)
            open(q, 'w', encoding='utf-8', newline='').write(t)
    if write and not bad:
        for p, t in now.items():
            open(os.path.join(root, p), 'w', encoding='utf-8', newline='').write(t)
        print('written:', ' '.join(sorted(now)))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
