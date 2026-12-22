#!/usr/bin/env python3
"""receipts.py --plat <worktree>/plat --out <folder> [--write] <fold output folders...>

J852, D2: the receipts of the nightly and the milestone tier are their jobs, run apart on ONE tree. Jobs, digest and budget are read from
the tree's own manifest, never retyped. Refused (exit 2, nothing written): a built job without its evidence among the folds or below
the bar's size, folds of two trees (a D3 (b) fold among them: make the receipts from the full pass on T1), legacy pieces.

Writes, for M0-t-00 S3, the two tiers' SECTIONS of plat/docs/build/summaries/M0-f-02b.json (sections.json; --write puts them into the
worktree's file, the pr section untouched). THE FORM IS A CONTRACT with M0-t-00 S3 (the managing session, 2026-12-22 23:46Z):
  { receipt: 'jobs', manifestDigest, foldedAt, foldSha256, jobs: [ { name, item, parts: [ { part, size, pieces: [
    { first, count, run, at, host, commit, exit, missing, calibrateVersion, calibrate: { before, after }, cpuMs, wallMs, logSha256 } ] } ] } ] }
  part, size   a unit of the manifest, or the job's own name where the runs cut it otherwise; a part's pieces tile [0, size), counted from 0
               (seed s is s - 1; the edge suite: fixture x 1000 + seed offset). A gap or an overlap is refused here.
  calibrate    the medians of five of the piece's own run, before and after it, or null; never pooled, a drift voids nothing
  cpuMs        user plus system time of the piece's processes; missing: the legs this machine could not run; exit: as it was, 3 included
Only built jobs are listed. The same piece may stand in both sections.
Also receipts.md, one row a job and container, for plat/docs/build/checks/session-runs.md, and receipts.json, whose sha256 the sections name."""
import json
import os
import re
import subprocess
import sys
import time

import kinds
import lib

COLUMNS = ['tier', 'job', 'item', 'status', 'evidence', 'run', 'tree', 'pieces', 'exit', 'result', 'cpu_s', 'wall_s', 'cal_before_ms', 'cal_after_ms', 'machine']
EVIDENCE = {'B-FUZZ (10⁶ per primitive)': [('fuzz', None), ('cmd', 'constructive-set')], 'fusion spike (full seed set)': [('fusion', None)], 'site spike (full seed set)': [('site', None)],
            'bent-cut F-CUT harness': [('cmd', 'bentcut-nightly')], 'cross-host run': [('cmd', 'crosshost')], 'determinism spike': [('determinism', None)], 'edge-suite (1 000 seeds)': [('edge', None)],
            'ladder-coverage bench': [('cmd', 'ladder-units')], 'F-CUT (10⁵ faces)': [('cmd', 'bentcut-fcut')]}
OTHER_LEGS = ['node-arm64', 'chromium', 'firefox', 'webkit']


def place(kind, command, job, units, p):
    """(part, size, first, count, missing) of one piece in its job."""
    s = p['spec']
    if kind == 'fuzz':
        return s['primitive'], 1_000_000, s['first'], s['runs'], []
    if kind == 'edge':
        return job, None, s['index'] * 1000 + s['from'], s['n'], []
    if kind in ('fusion', 'site'):
        return job, 1000 if kind == 'fusion' else 200, s['seeds'][0] - 1, len(s['seeds']), []
    if kind == 'determinism':
        return job, 100, s['seed'] - 1, 1, [x for x in ['node-x64-rosetta', *OTHER_LEGS] if x not in s['legs']]
    part = 'constructive set' if command == 'constructive-set' else units[0] if len(units) == 1 else job
    return part, 1, 0, 1, OTHER_LEGS if command == 'crosshost' else []


def tiled(where, size, pieces):
    """The problems of a part whose pieces do not tile [0, size)."""
    at, out = 0, []
    for p in sorted(pieces, key=lambda p: p['first']):
        if p['first'] > at:
            out.append(f'{where}: nothing from {at} to {p["first"]}')
        if p['first'] < at:
            out.append(f'{where}: {p["first"]} to {min(at, p["first"] + p["count"])} twice')
        at = max(at, p['first'] + p['count'])
    if at != size:
        out.append(f'{where}: ends at {at} of {size}')
    return out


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
        for c in x['containers']:
            if any((c['run'], c['command']) == (o['run'], o['command']) for y in reports.get(x['kind'], []) for o in y['containers']):
                problems.append(f"{d}: the run {c['run']}{' ' + c['command'] if c['command'] else ''} is in another fold too")
        reports.setdefault(x['kind'], []).append(x)
    found = manifests(plat)

    def evidence(tier, job, kind, command):
        got = [(x, c) for x in reports.get(kind, []) for c in x['containers'] if c['command'] == command]
        if not got:
            problems.append(f"{tier}: '{job}' has no evidence: no fold of {kind}{' ' + command if command else ''}")
        for x in {id(x): x for x, _ in got}.values():
            if kind in kinds.BAR and not kinds.BAR[kind](x['whole']):
                problems.append(f"{tier}: '{job}': the fold of {kind} is not the bar's size ({x['args']})")
        return got
    for tier, m in found.items():
        status = statuses(plat, tier)
        jobs = []
        for j in m['jobs']:
            name, st = j['name'], status[j['name']]
            if st != 'built':
                rows.append({**dict.fromkeys(COLUMNS), 'tier': tier, 'job': name, 'item': j['item'], 'status': st, 'result': 'not run'})
                continue
            if name not in EVIDENCE:
                problems.append(f"{tier}: the job '{name}' is built and this tool knows no run for it")
                continue
            parts = {}
            for kind, command in EVIDENCE[name]:
                for x, c in evidence(tier, name, kind, command):
                    reds = [r for r in x['reds'] if command is None or r.startswith(command + ':') or f'cmd-{command}:' in r]
                    first, last = next((v for v in c['calibrateBefore'] if v), None), next((v for v in reversed(c['calibrateAfter']) if v), None)
                    rows.append({'tier': tier, 'job': name, 'item': j['item'], 'status': st, 'evidence': kind + (f' {command}' if command else ''), 'run': re.sub(r'^(wip/)?run-', '', c['run']), 'tree': tree['commit'],
                                 'pieces': c['pieces'], 'exit': '+'.join(str(e) for e in c['exits']), 'result': f'red ({len(reds)})' if reds else 'incomplete' if kind == 'determinism' or c['exits'] == [3] else 'green',
                                 'cpu_s': c['cpuS'], 'wall_s': c['wallS'], 'cal_before_ms': lib.score(first), 'cal_after_ms': lib.score(last), 'machine': c['machine']})
                for x in reports.get(kind, []):
                    for p in x['pieces']:
                        if command is not None and p['spec']['command'] != command:
                            continue
                        part, size, at, count, missing = place(kind, command, name, j['units'], p)
                        before, after = p['before'] if isinstance(p['before'], dict) else None, p['after'] if isinstance(p['after'], dict) else None
                        if before and after and before['version'] != after['version']:
                            problems.append(f"{p['run']}: two calibrate versions in one run")
                        one = before or after or {}
                        parts.setdefault(part, {'part': part, 'size': size if size is not None else 1000 * j['fixtures'], 'pieces': []})['pieces'].append(
                            {'first': at, 'count': count, 'run': p['run'], 'at': p['at'], 'host': one.get('host'), 'commit': p['commit'], 'exit': p['exit'], 'missing': missing, 'calibrateVersion': one.get('version'),
                             'calibrate': {'before': lib.score(before), 'after': lib.score(after)}, 'cpuMs': None if p['cpuS'] is None else round(1000 * p['cpuS']), 'wallMs': None if p['wallS'] is None else round(1000 * p['wallS']), 'logSha256': p['logSha256']})
            if name.startswith('B-FUZZ') and set(parts) != set(j['units']):
                problems.append(f"{tier}: '{name}': parts {lib.some(sorted(set(j['units']) ^ set(parts)))} are not in both the manifest and the runs")
            for part in parts.values():
                part['pieces'].sort(key=lambda p: p['first'])
                problems += tiled(f"{tier}: '{name}', part '{part['part']}'", part['size'], part['pieces'])
            jobs.append({'name': name, 'item': j['item'], 'parts': [parts[u] for u in j['units'] if u in parts] + [p for u, p in parts.items() if u not in j['units']]})
        sections[tier] = {'receipt': 'jobs', 'manifestDigest': m['digest'], 'foldedAt': None, 'foldSha256': None, 'jobs': jobs}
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
    now = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
    for s in sections.values():
        s['foldedAt'], s['foldSha256'] = now, lib.sha_file(os.path.join(out, 'receipts.json'))
    lib.write_json(os.path.join(out, 'sections.json'), sections)
    text = [f"## Receipts of the nightly and the milestone tier, tree {tree['commit'][:8]} (J852, D2)", '', '| ' + ' | '.join(COLUMNS) + ' |', '|' + '---|' * len(COLUMNS)]
    text += ['| ' + ' | '.join('' if r[c] is None else str(r[c])[:8] if c == 'tree' else str(r[c]).replace('|', '/') for c in COLUMNS) + ' |' for r in rows]
    for tier, s in sections.items():
        ps = [(j['name'], p) for j in s['jobs'] for x in j['parts'] for p in x['pieces']]
        cals = {p['run']: p['calibrate'] for _, p in ps}
        moved = sorted(((abs(c['after'] / c['before'] - 1), r) for r, c in cals.items() if c['before'] and c['after']), reverse=True)
        text += ['', f"{tier}: {sum(p['cpuMs'] or 0 for _, p in ps) / 3.6e6:.1f} processor hours in {len(ps)} pieces; not green: {'; '.join(sorted({r['job'] + ' ' + r['result'] for r in rows if r['tier'] == tier and r['result'] not in ('green', 'not run')})) or 'none'}; "
                 f"runs without both scores: {lib.some(sorted(r for r, c in cals.items() if not c['before'] or not c['after'])) or 'none'}; scores that moved by more than 5 %: {'; '.join(f'{r} {100 * d:.1f} %' for d, r in moved if d > 0.05) or 'none'}."]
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
    return 1 if any(str(r['result']).startswith('red') for r in rows) else 0


if __name__ == '__main__':
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    sys.exit(lib.guarded(main, sys.argv[1:]))
