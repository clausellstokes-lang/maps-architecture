#!/usr/bin/env python3
"""launch.py --step 0|1|3|5 --commit <commit> --tools <branch> --parent <session id> --plat <worktree>/plat [--containers 26] [--seeds-props <list>]
          [--seeds-agree <list>] [--rerun <list.json> ...]

The launcher's table: which container runs what in a step of the runbook's section 2, with the prompt of each. The plans are kinds.py's
and the hours costs.json's (measured or estimated: README.md says which). The containers go to the runs so that the longest part is as
short as it can be. Step 0: R4c (forty seeds of 25 000 cases: at 100 000 one piece of arr/bands takes 2.7 h, all lost with its container), R4d (a hundred and four seeds of 5 000: one offsetFace case in five has no attraction, and at 20 000 offsetFace passes its test's limit of one hour). Step 1: the full pass, on T1. Step 3: the closing wave of D3 (b), on T2, with limits.py's lists.
Step 5: R11, R14's dry run and R20, on F. The seed sweep (R10) stays sweep.sh's; R15 to R17 are one child each by hand."""
import json
import os
import subprocess
import sys

import kinds
import lib

START_H = 0.08   # worktree, install, calibrate, last push (measured: minutes)


def runs_of(step, o):
    if step == '0':
        return [('R4c', 'props', {'seeds': o['seeds-props'], 'runs': '25000'}), ('R4d', 'agree', {'seeds': o['seeds-agree'], 'runs': '5000'})]
    if step == '1':
        return [('R1', 'fusion', {'seeds': '1-1000'}), ('R2', 'site', {'seeds': '1-200'}), ('R3', 'edge', {}), ('R4', 'fuzz', {}), ('R9', 'determinism', {'seeds': '1-100', 'pairs': '20', 'checks': '2'}),
                ('Rx', 'cmd', {'jobs': ','.join(kinds.BEFORE_FREEZE)})]
    if step == '3':
        out = [('R3', 'edge', {}), ('R9', 'determinism', {'seeds': '1-100', 'pairs': '20', 'checks': '2'}),
               ('Rx', 'cmd', {'jobs': ','.join(j for j in kinds.BEFORE_FREEZE if j not in ('fuzz-bar-whole', 'constructive-set', 'bentcut', 'bentcut-nightly', 'bentcut-fcut'))})]
        for p in o['rerun']:
            r = lib.read_json(p)
            if r['newTree']['commit'] != o['commit']:
                raise SystemExit(f"{p} is a list for {r['newTree']['commit'][:8]}, not for {o['commit'][:8]}")
            if r['seeds']:
                out.append(('R1b' if r['kind'] == 'fusion' else 'R2b', r['kind'], {'seeds': lib.short_ints(r['seeds'])}))
        return out
    if step == '5':
        return [('R11', 'suite', {}), ('Ry', 'cmd', {'jobs': 'worklimits,world-sites-gate,landed-verify,scan'})]
    raise SystemExit('step must be 0, 1, 3 or 5')


def longest(jobs, n, workers):
    """Hours of the longest of n parts: at least its share over its workers, at least its longest job."""
    out = 0
    for i in range(1, n + 1):
        mine = kinds.part_of(jobs, f'{i}/{n}')
        out = max(out, sum(j['cost'] for j in mine) / workers, max(j['cost'] for j in mine))
    return out / 3600 + START_H


def share(plans, containers):
    n = {k: 1 for k in plans}
    if len(n) > containers:
        raise SystemExit(f'{len(n)} runs do not fit into {containers} containers')
    hours = {k: longest(*p[:1], 1, p[1]) for k, p in plans.items()}
    stuck = set()
    while sum(n.values()) < containers and len(stuck) < len(n):
        k = max((x for x in n if x not in stuck), key=lambda x: hours[x])
        if n[k] + 1 > len(plans[k][0]) or (h := longest(plans[k][0], n[k] + 1, plans[k][1])) > hours[k] - 0.02:
            stuck.add(k)   # another container would not shorten it
            continue
        n[k] += 1
        hours[k] = h
    return n, hours


def main(argv):
    o = {'containers': '26', 'rerun': [], 'seeds-props': None, 'seeds-agree': None}
    i = 0
    while i < len(argv):
        k = argv[i].lstrip('-')
        if k == 'rerun':
            o['rerun'].append(argv[i + 1])
        elif k in ('step', 'commit', 'tools', 'parent', 'plat', 'containers', 'seeds-props', 'seeds-agree'):
            o[k] = argv[i + 1]
        else:
            raise SystemExit(f'unknown option {argv[i]}')
        i += 2
    if not {'step', 'commit', 'tools', 'parent', 'plat'} <= set(o):
        raise SystemExit(__doc__)
    tree = lib.tree_of(o['commit'])
    o['commit'] = tree['commit']
    if lib.tree_of('HEAD', cwd=o['plat'])['plat'] != tree['plat']:
        raise SystemExit(f"{o['plat']} does not stand on {tree['commit'][:8]}: the plans of fuzz and suite are read from the tree")
    runs = runs_of(o['step'], o)
    if o['step'] == '0' and not (o['seeds-props'] and o['seeds-agree']):
        raise SystemExit('step 0 needs --seeds-props and --seeds-agree')
    plans = {r: (kinds.plan(kind, args, os.path.abspath(o['plat'])), 1 if kind == 'cmd' else 3) for r, kind, args in runs}
    n, hours = share(plans, int(o['containers']))
    print(f"Step {o['step']} on {tree['commit'][:8]}: {sum(n.values())} containers, the longest about {max(hours.values()):.1f} h, {sum(sum(j['cost'] for j in p) for p, _ in plans.values()) / 3600:.0f} core hours.\n")
    print('| container | run | jobs | about, h |\n|---|---|---|---|')
    prompts = []
    for r, kind, args in runs:
        for i in range(1, n[r] + 1):
            part = f'{i}/{n[r]}'
            mine = kinds.part_of(plans[r][0], part)
            h = max(sum(j['cost'] for j in mine) / plans[r][1], max(j['cost'] for j in mine)) / 3600 + START_H
            name = f"final-{r.lower()}-{tree['commit'][:4]}-{i:02d}"
            print(f'| {name} | {r} {kind} | {len(mine)} of {len(plans[r][0])} | {h:.1f} |')
            a = ' '.join([f'part={part}'] + [f'{k}={v}' for k, v in args.items()])
            prompts.append(f"You are a RUN CHILD: read tools/session/gates/final/run-child.md on the branch {o['tools']} (git show), and tools/session/gates/run-child.md beside it, and do what they say. "
                           f"PARENT = {o['parent']}; NAME = {name}; COMMIT = {tree['commit']}; TOOLS = {o['tools']}; KIND = {kind}; ARGS = {a}")
    print('\nPrompts, one container each:\n')
    print('\n'.join(prompts))
    print('\nThe folds, when all are COMPLETE (a worktree of the tree with its packages installed, clean):\n')
    for r, kind, args in runs:
        names = ' '.join(f"wip/run-final-{r.lower()}-{tree['commit'][:4]}-{i:02d}" for i in range(1, n[r] + 1))
        a = ' '.join(f'{k}={v}' for k, v in args.items())
        if r in ('R1b', 'R2b'):
            print(f"{r}: add {names} to the sources of {kind}'s fold and give it --rerun <list>")
        else:
            print(f"python3 fold.py {kind} --tree {tree['commit'][:10]} --plat <worktree>/plat --out <folder>/{r} {a} {names}".replace('  ', ' '))
    return 0


if __name__ == '__main__':
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    sys.exit(lib.guarded(main, sys.argv[1:]))
