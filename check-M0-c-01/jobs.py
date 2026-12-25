#!/usr/bin/env python3
"""jobs.py: the census jobs of the check, one line a job: <store> <until> <family> <seed>...
own-s3 (twice in one process), own-s5: the checker's own 40 towns and LINE 5's three; sample-s3: every town of the builder's census-3 whose
seed % 3 == 1; sample-s5: every town of its census-5 whose seed % 3 == 0."""
import os
W = '/home/user/maps-scratch/waves'
def chunks(xs, n): return [xs[i:i + n] for i in range(0, len(xs), n)]
own = {'flat': list(range(104, 114)), 'river': list(range(104, 114)), 'relief60': list(range(104, 114)), 'relief3000': [30, 31, 32, 33], 'relief60t': [301, 302, 303], 'smallriver': [1001, 1002, 1003]}
out = []
for fam, seeds in own.items():
    for c in chunks(seeds, 5): out.append(('own-s3', 'S3', fam, c))
out.append(('own-s3', 'S3', 'relief60', [95, 96, 97]))
for fam, seeds in own.items():
    for c in chunks(seeds, 1 if fam == 'relief3000' else 3): out.append(('own-s5', 'S5', fam, c))
def store(name, rest):
    d = f'{W}/{name}'
    for fam in sorted(os.listdir(d)):
        if not os.path.isdir(f'{d}/{fam}'): continue
        seeds = sorted(int(f[:-5]) for f in os.listdir(f'{d}/{fam}') if f.endswith('.json'))
        yield fam, [s for s in seeds if s % 3 == rest]
for fam, seeds in store('census-3', 1):
    for c in chunks(seeds, 3 if fam == 'relief3000' else 25 if fam == 'smallriver' else 10): out.append(('sample-s3', 'S3', fam, c))
for fam, seeds in store('census-5', 0):
    for c in chunks(seeds, 1 if fam == 'relief3000' else 3): out.append(('sample-s5', 'S5', fam, c))
for s, u, f, c in out: print(s, u, f, ' '.join(map(str, c)))
