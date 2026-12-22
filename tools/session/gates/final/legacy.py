#!/usr/bin/env python3
"""legacy.py <kind> <results folder> <summary.txt> <out folder>    December's result files (longrun.sh) as pieces.

longrun.sh stamped nothing on a file: the tree is what the run's own summary line says ("tree 00a132cf"), so an envelope made here
is marked legacy, and fold.py takes it only with --legacy and says so in its section. For the proofs on December's runs; the final
runs are run.py's."""
import os
import re
import shutil
import sys

import lib

kind, src, summary, out = sys.argv[1:5]
text = open(summary, encoding='utf-8').read()
m = re.search(r'^run: (\w+) .* tree ([0-9a-f]+) ', text, re.M)
if not m or m[1] != kind:
    raise SystemExit(f'{summary}: no line "run: {kind} … tree <commit>"')
tree = lib.tree_of(m[2])
for n in sorted(os.listdir(src)):
    d = lib.read_json(os.path.join(src, n))
    if kind == 'edge':
        if d.get('none'):
            continue
        spec = {'index': d['index'], 'from': d['from'], 'n': d['seeds']}
    elif kind == 'fusion':
        spec = {'seeds': list(range(d['from'], d['from'] + d['seeds'])), 'size': 'city' if d['frameHa'] is None else 'test'}
    else:
        spec = {'seeds': list(range(d['seeds']['first'], d['seeds']['first'] + d['seeds']['count'])), 'size': d['size']}
    p = os.path.join(out, 'pieces', n[:-5])
    os.makedirs(p)
    shutil.copy(os.path.join(src, n), os.path.join(p, 'data.json'))
    lib.seal(p, {'kind': kind, 'id': n[:-5], 'spec': spec, 'tree': tree, 'dirty': [], 'legacy': True, 'machine': 'not recorded', 'run': os.path.basename(src.rstrip('/')),
                 'tools': 'longrun.sh', 'env': {}, 'started': None, 'ended': None, 'wallS': None, 'cpuS': None, 'maxRssMb': None, 'exit': 0})
print(len(os.listdir(os.path.join(out, 'pieces'))), 'pieces of tree', tree['commit'][:8])
