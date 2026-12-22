#!/usr/bin/env python3
"""receipts.py --plat <worktree>/plat --out <folder> <fold output folders...>

J852, D2: the receipts of the nightly and the milestone tier are their jobs, run apart on ONE tree. The jobs are read from the tree's
own manifest (tier:nightly and tier:milestone --list), never retyped; every built job must have its evidence among the folds, at the
bar's size and on this tree, else the table is refused (exit 2) and the job named.

THE COLUMNS ARE A CONTRACT (M0-t-00 S3 projects the two tiers from them); a new one goes to the end, none is renamed or dropped:
  tier          nightly | milestone
  job, item     as the manifest names them
  status        the manifest's: built, or why there is nothing to run
  evidence      the kind of run.py, and the command for a single command
  run           the container's run name (its branch is wip/run-<run>)
  tree          the commit the job ran on
  pieces        how many sealed pieces of the job this container ran
  exit          the pieces' exits that occur, joined by +
  result        the whole fold's word for the job: green, red (n), or not run
  cpu_s         processor seconds, all processes of the pieces
  wall_s        the pieces' own seconds, summed; three ran side by side (a single command ran alone)
  cal_before_ms, cal_after_ms   the container's calibrate score with no job running, at its first launch and at its end
  machine       tools/machine_profile.py --id
  shared        the other jobs of the same tier that this same run is the evidence of: count its seconds once
Writes receipts.json (the rows) and receipts.md (the table, for plat/docs/build/checks/session-runs.md)."""
import os
import re
import subprocess
import sys

import kinds
import lib

COLUMNS = ['tier', 'job', 'item', 'status', 'evidence', 'run', 'tree', 'pieces', 'exit', 'result', 'cpu_s', 'wall_s', 'cal_before_ms', 'cal_after_ms', 'machine', 'shared']
EVIDENCE = {'B-FUZZ (10⁶ per primitive)': [('fuzz', None), ('cmd', 'fuzz-bar-whole')], 'fusion spike (full seed set)': [('fusion', None)], 'site spike (full seed set)': [('site', None)],
            'bent-cut F-CUT harness': [('cmd', 'bentcut')], 'cross-host run': [('cmd', 'crosshost')], 'determinism spike': [('determinism', None)], 'edge-suite (1 000 seeds)': [('edge', None)],
            'ladder-coverage bench': [('cmd', 'ladder-coverage'), ('cmd', 'ladder-again')], 'F-CUT (10⁵ faces)': [('cmd', 'bentcut')]}
BAR = {'fusion': lambda w: w == {'seeds': list(range(1, 1001)), 'size': 'city'}, 'site': lambda w: w == {'seeds': list(range(1, 201)), 'size': 'city'},
       'edge': lambda w: w == {'seeds': 1000, 'complete': True}, 'determinism': lambda w: w['seeds'] == list(range(1, 101)) and w['size'] == 'city' and w['pairs'] >= 20 and w['checks'] >= 2,
       'fuzz': lambda w: w.get('prims', 'all') == 'all' and int(w.get('runs', 1_000_000)) >= 1_000_000}


def jobs_of(plat, tier):
    r = subprocess.run(['corepack', 'pnpm', '-s', f'tier:{tier}', '--', '--list'], cwd=plat, env=lib.clean_env(), capture_output=True, text=True)
    rows = re.findall(rf'^tier {tier}: (.+?) — (.+) \(([\w-]+); [^()]*\)$', r.stdout, re.M)
    if not rows or len(rows) != len([x for x in r.stdout.split('\n') if x.startswith(f'tier {tier}: ')]):
        raise SystemExit(f'the job list of tier:{tier} could not be read: {r.stdout[:600]}{r.stderr[-300:]}')
    return rows


def table(plat, folds):
    problems, rows = [], []
    tree = lib.tree_of('HEAD', cwd=plat)
    reports = {}
    for d in folds:
        p = os.path.join(d, 'report.json')
        if not os.path.isfile(p):
            problems.append(f'{d}: no fold here' + (' (it was refused)' if os.path.isfile(os.path.join(d, 'REFUSED.txt')) else ''))
            continue
        x = lib.read_json(p)
        if x['kind'] in reports and x['kind'] != 'cmd':
            problems.append(f"two folds of {x['kind']}: {d}")
        if x['stamp']['plat'] != tree['plat'] and x['stamp'].get('rerun', {}).get('plat') != tree['plat']:
            problems.append(f"{d}: folded from tree {x['stamp']['tree'][:8]}, not {tree['commit'][:8]}")
        if x['stamp'].get('legacy'):
            problems.append(f'{d}: legacy pieces are no receipt')
        reports.setdefault(x['kind'], []).append(x)
    for tier in ('nightly', 'milestone'):
        listed = jobs_of(plat, tier)
        for job, status, item in listed:
            base = {'tier': tier, 'job': job, 'item': item, 'status': status}
            if status != 'built':
                rows.append({**dict.fromkeys(COLUMNS), **base, 'result': 'not run'})
                continue
            if job not in EVIDENCE:
                problems.append(f"{tier}: the job '{job}' is built and this tool knows no run for it")
                continue
            for kind, command in EVIDENCE[job]:
                got = [(x, c) for x in reports.get(kind, []) for c in x['containers'] if c['command'] == command]
                if not got:
                    problems.append(f"{tier}: '{job}' has no evidence: no fold of {kind}{' ' + command if command else ''}")
                for x in {id(x): x for x, _ in got}.values():
                    if kind in BAR and not BAR[kind](x['whole']):
                        problems.append(f"{tier}: '{job}': the fold of {kind} is not the bar's size ({x['args']})")
                shared = [j for j, st, _ in listed if j != job and st == 'built' and (kind, command) in EVIDENCE.get(j, [])]
                for x, c in got:
                    mine = [r for r in x['reds'] if command is None or r.startswith(command + ':')]
                    before, after = [v for v in c['calibrateBefore'] if v is not None], [v for v in c['calibrateAfter'] if v is not None]
                    if not before or not after:
                        problems.append(f"{tier}: '{job}': the run {c['run']} has no calibrate score {'before' if not before else 'after'} it")
                    rows.append({**base, 'evidence': kind + (f' {command}' if command else ''), 'run': re.sub(r'^(wip/)?run-', '', c['run']), 'tree': x['stamp']['tree'], 'pieces': c['pieces'],
                                 'exit': '+'.join(str(e) for e in c['exits']), 'result': f'red ({len(mine)})' if mine else 'green', 'cpu_s': c['cpuS'], 'wall_s': c['wallS'],
                                 'cal_before_ms': before[0] if before else None, 'cal_after_ms': after[-1] if after else None, 'machine': c['machine'], 'shared': ', '.join(shared)})
    return tree, rows, problems


def main(argv):
    opts, folds, i = {}, [], 0
    while i < len(argv):
        if argv[i] in ('--plat', '--out'):
            opts[argv[i][2:]] = argv[i + 1]
            i += 1
        else:
            folds.append(argv[i])
        i += 1
    if set(opts) != {'plat', 'out'} or not folds:
        raise SystemExit(__doc__)
    os.makedirs(opts['out'], exist_ok=True)
    for n in ('receipts.json', 'receipts.md'):
        if os.path.exists(os.path.join(opts['out'], n)):
            os.remove(os.path.join(opts['out'], n))
    tree, rows, problems = table(os.path.abspath(opts['plat']), folds)
    if problems:
        print(f'REFUSED: {len(problems)} problem(s); no table is written.\n' + '\n'.join('- ' + p for p in problems))
        return 2
    lib.write_json(os.path.join(opts['out'], 'receipts.json'), {'tree': tree, 'columns': COLUMNS, 'rows': rows})
    out = [f"## Receipts of the nightly and the milestone tier, tree {tree['commit'][:8]} (J852, D2)", '', '| ' + ' | '.join(COLUMNS) + ' |', '|' + '---|' * len(COLUMNS)]
    out += ['| ' + ' | '.join('' if r[c] is None else str(r[c])[:8] if c == 'tree' else str(r[c]).replace('|', '/') for c in COLUMNS) + ' |' for r in rows]
    for tier in ('nightly', 'milestone'):
        once = {(r['evidence'], r['run']): r['cpu_s'] for r in rows if r['tier'] == tier and r['cpu_s'] is not None}
        out.append('' if tier == 'nightly' else '')
        out.append(f'{tier}: {sum(once.values()) / 3600:.1f} processor hours, each run counted once; not green: ' + ('; '.join(sorted({f"{r['job']} {r['result']}" for r in rows if r['tier'] == tier and r['result'] != 'green'})) or 'none') + '.')
    with open(os.path.join(opts['out'], 'receipts.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(out) + '\n')
    print('\n'.join(out))
    return 1 if any(str(r['result']).startswith('red') for r in rows) else 0


if __name__ == '__main__':
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    sys.exit(main(sys.argv[1:]))
