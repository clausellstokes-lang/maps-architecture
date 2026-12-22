#!/usr/bin/env python3
"""receipts.py --plat <worktree>/plat --out <folder> [--write] <fold output folders...>

J852, D2: the receipts of the nightly and the milestone tier are their jobs, run apart on ONE tree. Jobs, digest and budget are read from
the tree's own manifest, never retyped. Refused (exit 2, nothing written): a built job without its evidence among the folds or below
the bar's size, folds of two trees (a D3 (b) fold among them: make the receipts from the full pass on T1), legacy pieces.

Writes, for M0-t-00 S3, the two tiers' SECTIONS of plat/docs/build/summaries/M0-f-02b.json (sections.json; --write puts them into the
worktree's file, the pr section untouched). THE FORM IS A CONTRACT with M0-t-00 S3 (the managing session, 2026-12-22):
  run: { source, at, mode: 'jobs', tree, reportSha256, manifestDigest }, receipt: 'jobs', today's fields of a section,
  jobs: [ today's fields of a job, run: { at, host, calibrateVersion, calibrate: { before, after } } ]
What a job run in many containers adds:
  - its `calibrate` is the pair for which CPU / mean(before, after) is exactly the sum of its containers' CPU / mean(before, after): the
    projection is the one that the containers taken singly would give. `run.containers` holds each one's own numbers, `run.worstDrift`
    the largest |after / before - 1| among them, which the pooled pair would hide.
  - `run.unmeasured` says why a job has no pair (a container without a score, two calibrate versions); before and after are then null.
  - `run.covers` where this machine can run only a part of the job (one of the five legs): its CPU is that part's.
Also receipts.md, one row a job and container, for plat/docs/build/checks/session-runs.md, and receipts.json, whose sha256 the sections name."""
import json
import os
import re
import subprocess
import sys

import kinds
import lib

COLUMNS = ['tier', 'job', 'item', 'status', 'evidence', 'run', 'tree', 'pieces', 'exit', 'result', 'cpu_s', 'wall_s', 'cal_before_ms', 'cal_after_ms', 'machine']
ONE_LEG = 'one of the five legs (x86-64 Node); the other four need the Mac, and their CPU is not in this row'
EVIDENCE = {'B-FUZZ (10⁶ per primitive)': [('fuzz', None), ('cmd', 'constructive-set')], 'fusion spike (full seed set)': [('fusion', None)], 'site spike (full seed set)': [('site', None)],
            'bent-cut F-CUT harness': [('cmd', 'bentcut-nightly')], 'cross-host run': [('cmd', 'crosshost')], 'determinism spike': [('determinism', None)], 'edge-suite (1 000 seeds)': [('edge', None)],
            'ladder-coverage bench': [('cmd', 'ladder-coverage')], 'F-CUT (10⁵ faces)': [('cmd', 'bentcut-fcut')]}
ALSO = {'ladder-coverage bench': ('cmd', 'ladder-again')}   # must be there (the second process's same bytes); its time is no part of the job
COVERS = {'cross-host run': ONE_LEG, 'determinism spike': ONE_LEG}
BAR = {'fusion': lambda w: w == {'seeds': list(range(1, 1001)), 'size': 'city'}, 'site': lambda w: w == {'seeds': list(range(1, 201)), 'size': 'city'},
       'edge': lambda w: w == {'seeds': 1000, 'complete': True}, 'determinism': lambda w: w['seeds'] == list(range(1, 101)) and w['size'] == 'city' and w['pairs'] >= 20 and w['checks'] >= 2,
       'fuzz': lambda w: w.get('prims', 'all') == 'all' and int(w.get('runs', 1_000_000)) >= 1_000_000}


def statuses(plat, tier):
    r = subprocess.run(['corepack', 'pnpm', '-s', f'tier:{tier}', '--', '--list'], cwd=plat, env=lib.clean_env(), capture_output=True, text=True)
    rows = re.findall(rf'^tier {tier}: (.+?) — (.+) \(([\w-]+); [^()]*\)$', r.stdout, re.M)
    if not rows or len(rows) != len([x for x in r.stdout.split('\n') if x.startswith(f'tier {tier}: ')]):
        raise SystemExit(f'the job list of tier:{tier} could not be read: {r.stdout[:600]}{r.stderr[-300:]}')
    return {name: status for name, status, _ in rows}


def manifests(plat):
    r = subprocess.run(kinds.TSX + [os.path.join(lib.HERE, 'manifest.mts'), plat], cwd=plat, env=lib.clean_env(), capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit(f'the manifests could not be read: {r.stderr[-400:]}')
    return json.loads(r.stdout.strip().split('\n')[-1])


def pooled(cs):
    """run: { at, host, calibrateVersion, calibrate } of one job over its containers."""
    out = {'at': min(c['started'] for c in cs), 'host': None, 'calibrateVersion': None, 'calibrate': {'before': None, 'after': None}, 'worstDrift': None,
           'containers': [{'run': c['run'], 'cpuMs': round(1000 * c['cpuS']), 'before': lib.score(c['before']), 'after': lib.score(c['after']), 'cpu': (c['before'] or {}).get('host', {}).get('cpu')} for c in cs]}
    lacking = [c['run'] for c in cs if not lib.score(c['before']) or not lib.score(c['after'])]
    if lacking:
        out['unmeasured'] = f'no calibrate score before or after the run in {lib.some(lacking)}'
        return out
    versions = {x['version'] for c in cs for x in (c['before'], c['after'])}
    if len(versions) > 1:
        out['unmeasured'] = f'calibrate versions {sorted(versions)} in one job'
        return out
    pairs = [(c['cpuS'], c['before']['score'], c['after']['score']) for c in cs]
    total = sum(w for w, _, _ in pairs)
    mean = total / sum(w / ((b + a) / 2) for w, b, a in pairs)
    out['host'] = cs[0]['before']['host']
    out['calibrateVersion'] = versions.pop()
    out['calibrate'] = {k: mean * sum(w * p[i] / ((p[0] + p[1]) / 2) for w, *p in pairs) / total for i, k in enumerate(('before', 'after'))}
    out['worstDrift'] = max(abs(a / b - 1) for _, b, a in pairs)
    return out


def build(plat, folds):
    problems, rows, sections = [], [], {}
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
        if x['stamp']['plat'] != tree['plat'] or 'rerun' in x['stamp']:
            problems.append(f"{d}: folded from tree {x['stamp']['tree'][:8]}" + (f" and {x['stamp']['rerun']['tree'][:8]}" if 'rerun' in x['stamp'] else '') + f", not from {tree['commit'][:8]} alone")
        if x['stamp'].get('legacy'):
            problems.append(f'{d}: legacy pieces are no receipt')
        reports.setdefault(x['kind'], []).append(x)
    found = manifests(plat)

    def evidence(tier, job, kind, command):
        got = [(x, c) for x in reports.get(kind, []) for c in x['containers'] if c['command'] == command]
        if not got:
            problems.append(f"{tier}: '{job}' has no evidence: no fold of {kind}{' ' + command if command else ''}")
        for x in {id(x): x for x, _ in got}.values():
            if kind in BAR and not BAR[kind](x['whole']):
                problems.append(f"{tier}: '{job}': the fold of {kind} is not the bar's size ({x['args']})")
        return got
    for tier, m in found.items():
        status = statuses(plat, tier)
        jobs, pending, unbuilt = [], [], []
        for j in m['jobs']:
            name, st = j['name'], status[j['name']]
            row = {'name': name, 'item': j['item'], 'status': st, 'outcome': 'not run', 'size': None, 'unitsRun': 0, 'failedUnits': [], 'wallMs': 0, 'cpuMs': 0}
            if st != 'built':
                (unbuilt if st.startswith('not-built') else pending).append({'name': name, 'status': st})
                rows.append({**dict.fromkeys(COLUMNS), 'tier': tier, 'job': name, 'item': j['item'], 'status': st, 'result': 'not run'})
                jobs.append(row)
                continue
            if name not in EVIDENCE:
                problems.append(f"{tier}: the job '{name}' is built and this tool knows no run for it")
                continue
            if name in ALSO:
                for x, c in evidence(tier, name, *ALSO[name]):
                    if c['exits'] != [0] or any(r.startswith('docs/build/summaries/M0-x-05.json') for r in x['reds']):
                        row['failedUnits'].append({'unit': 'the summary reproduced byte for byte in a second process', 'code': 1})
            mine = []
            for kind, command in EVIDENCE[name]:
                for x, c in evidence(tier, name, kind, command):
                    reds = [r for r in x['reds'] if command is None or r.startswith(command + ':')]
                    first = next((v for v in c['calibrateBefore'] if v), None)
                    last = next((v for v in reversed(c['calibrateAfter']) if v), None)
                    mine.append({**c, 'before': first if isinstance(first, dict) else None, 'after': last if isinstance(last, dict) else None})
                    row['unitsRun'] += c['pieces']
                    row['failedUnits'] += [{'unit': f"{c['run']}{' ' + command if command else ''}", 'code': e} for e in c['exits'] if e != 0]
                    if reds and not any(u['unit'] == f'{kind}: the fold' for u in row['failedUnits']) and command is None:
                        row['failedUnits'].append({'unit': f'{kind}: the fold', 'code': 1, 'reds': len(reds)})
                    rows.append({'tier': tier, 'job': name, 'item': j['item'], 'status': st, 'evidence': kind + (f' {command}' if command else ''), 'run': re.sub(r'^(wip/)?run-', '', c['run']), 'tree': tree['commit'],
                                 'pieces': c['pieces'], 'exit': '+'.join(str(e) for e in c['exits']), 'result': f'red ({len(reds)})' if reds else 'green', 'cpu_s': c['cpuS'], 'wall_s': c['wallS'],
                                 'cal_before_ms': lib.score(first), 'cal_after_ms': lib.score(last), 'machine': c['machine']})
            if name in COVERS and not any(u['code'] == 3 for u in row['failedUnits']):
                row['failedUnits'].append({'unit': 'four of the five legs blocked here', 'code': 3})   # as the tier's own runner: incomplete is no pass
            if mine:
                row.update(size=j['size'], outcome='fail' if row['failedUnits'] else 'pass', wallMs=round(1000 * sum(c['wallS'] for c in mine)), cpuMs=round(1000 * sum(c['cpuS'] for c in mine)), run=pooled(mine))
                if name in COVERS:
                    row['run']['covers'] = COVERS[name]
            jobs.append(row)
        ran = [r for r in jobs if r['unitsRun']]
        cpu, wall = sum(r['cpuMs'] for r in jobs), sum(r['wallMs'] for r in jobs)
        fail = any(r['outcome'] == 'fail' for r in jobs)
        sections[tier] = {'run': {'source': 'tools/session/gates/final/receipts.py (the jobs run apart, J852)', 'at': max((r['run']['at'] for r in ran), default=None), 'mode': 'jobs', 'tree': tree['commit'], 'reportSha256': None, 'manifestDigest': m['digest']},
                          'receipt': 'jobs', 'partial': None, 'verdict': 'fail' if fail else 'pass', 'endToEnd': not unbuilt,
                          'counts': {'jobs': len(jobs), 'run': len(ran), 'passed': sum(r['outcome'] == 'pass' for r in jobs), 'failed': sum(r['outcome'] == 'fail' for r in jobs), 'overBudget': 0, 'pending': len(pending), 'notBuilt': len(unbuilt)},
                          'wallMs': wall, 'cpuMs': cpu, 'elapsedMs': wall, 'budget': {'ms': m['budget']['ms'], 'cores': m['budget']['cores'], 'basis': 'cpu ÷ 16', 'figureMs': round(cpu / m['budget']['cores']), 'verdict': 'unjudged', 'gating': False},
                          'authority': 'contended', 'jobs': jobs, 'pending': [{**p, 'file': None} for p in pending], 'notBuilt': unbuilt}
    return tree, rows, sections, problems


def main(argv):
    opts, folds, write, i = {}, [], False, 0
    while i < len(argv):
        if argv[i] in ('--plat', '--out'):
            opts[argv[i][2:]] = argv[i + 1]
            i += 1
        elif argv[i] == '--write':
            write = True
        else:
            folds.append(argv[i])
        i += 1
    if set(opts) != {'plat', 'out'} or not folds:
        raise SystemExit(__doc__)
    plat, out = os.path.abspath(opts['plat']), opts['out']
    os.makedirs(out, exist_ok=True)
    for n in ('receipts.json', 'receipts.md', 'sections.json'):
        if os.path.exists(os.path.join(out, n)):
            os.remove(os.path.join(out, n))
    tree, rows, sections, problems = build(plat, folds)
    if problems:
        print(f'REFUSED: {len(problems)} problem(s); no receipt is written.\n' + '\n'.join('- ' + p for p in problems))
        return 2
    lib.write_json(os.path.join(out, 'receipts.json'), {'tree': tree, 'columns': COLUMNS, 'rows': rows})
    for s in sections.values():
        s['run']['reportSha256'] = lib.sha_file(os.path.join(out, 'receipts.json'))
    lib.write_json(os.path.join(out, 'sections.json'), sections)
    text = [f"## Receipts of the nightly and the milestone tier, tree {tree['commit'][:8]} (J852, D2)", '', '| ' + ' | '.join(COLUMNS) + ' |', '|' + '---|' * len(COLUMNS)]
    text += ['| ' + ' | '.join('' if r[c] is None else str(r[c])[:8] if c == 'tree' else str(r[c]).replace('|', '/') for c in COLUMNS) + ' |' for r in rows]
    for tier, s in sections.items():
        un = [f"{j['name']} ({j['run']['unmeasured']})" for j in s['jobs'] if 'unmeasured' in j.get('run', {})]
        drift = [f"{j['name']} {100 * j['run']['worstDrift']:.1f} %" for j in s['jobs'] if j.get('run', {}).get('worstDrift') and j['run']['worstDrift'] > 0.05]
        text += ['', f"{tier}: {s['verdict']}, {s['cpuMs'] / 3.6e6:.1f} processor hours; failed: {lib.some([j['name'] for j in s['jobs'] if j['outcome'] == 'fail']) or 'none'}; unmeasured: {'; '.join(un) or 'none'}; a container's score moved by more than 5 %: {'; '.join(drift) or 'none'}."]
    with open(os.path.join(out, 'receipts.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(text) + '\n')
    print('\n'.join(text))
    if write:
        p = os.path.join(plat, 'docs/build/summaries/M0-f-02b.json')
        d = lib.read_json(p)
        d['tiers'].update(sections)
        with open(p, 'w', encoding='utf-8') as f:
            f.write(json.dumps(d, indent=2, ensure_ascii=False) + '\n')
        print('written: docs/build/summaries/M0-f-02b.json')
    return 1 if any(s['verdict'] == 'fail' for s in sections.values()) else 0


if __name__ == '__main__':
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    sys.exit(main(sys.argv[1:]))
