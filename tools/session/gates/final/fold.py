#!/usr/bin/env python3
"""fold.py <kind> --tree <commit> --plat <worktree>/plat --out <folder> [options] [key=value ...] <run folders or branches...>

Folds the pieces of one final run, from however many containers, into its record. The key=value arguments are the run's own, as given
to run.py, WITHOUT part=: the plan made from them is what must be there. A source is a folder (a run's state, or one holding
pieces/) or a branch name wip/run-... (fetched). <plat> is a worktree of the pieces' tree with its packages installed: the harness
that folds is the harness that ran.

  exit 2  REFUSED, nothing written: a piece missing, a piece twice, a piece of another tree or another order, a file changed after it
          was sealed, a piece run on a changed tree, a piece that contradicts itself. Every one is named.
  exit 1  RED: whole, and something in it did not pass; each red is named. Written to <out>, not into the tree.
  exit 0  whole and green.

<out> gets summary.json (the committed summary's form, where the kind has one), report.json, and section.md, ready to paste into
plat/docs/build/checks/session-runs.md (D12). --write copies the summary to its place under <plat>/docs/build/summaries/; with a red
result it does so only with --write-red as well.
  --legacy              take envelopes that legacy.py made (their tree is the old run's word)
  --rerun <list.json>   D3 (b): the list of limits.py; its seeds must come from pieces of its new tree, all others from --tree"""
import collections
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time

import kinds
import lib

SUMMARY = {'fusion': 'M0-c-06', 'site': 'M0-e-06', 'edge': 'M0-x-06', 'determinism': 'M0-d-09'}
RUN = {'fusion': 'R1', 'site': 'R2', 'edge': 'R3', 'fuzz': 'R4', 'props': 'R4c', 'agree': 'R4d', 'determinism': 'R9', 'suite': 'R11', 'cmd': 'the single commands'}
REACHED = {'props': 1_000_000, 'agree': 100_000}   # D8, D9: the number a kernel bar's nightly half asks for


def gather(sources, tmp):
    out = []
    for s in sources:
        if os.path.isdir(s):
            out.append((os.path.basename(s.rstrip('/')), s))
            continue
        if not s.startswith('wip/run-'):
            raise SystemExit(f'neither a folder nor a run branch: {s}')
        lib.git('fetch', '-q', lib.REMOTE, f'+refs/heads/{s}:refs/remotes/final/{s}')
        d = os.path.join(tmp, s.replace('/', '_'))
        os.makedirs(os.path.join(d, 'pieces'))
        tar = subprocess.run(['git', '-C', lib.REPO, 'show', f'refs/remotes/final/{s}:results.tgz'], capture_output=True, check=True).stdout
        subprocess.run(['tar', 'xz', '-C', os.path.join(d, 'pieces')], input=tar, check=True)
        m = subprocess.run(['git', '-C', lib.REPO, 'show', f'refs/remotes/final/{s}:meta.json'], capture_output=True, text=True)
        if m.returncode == 0:
            open(os.path.join(d, 'meta.json'), 'w', encoding='utf-8').write(m.stdout)
        out.append((s, d))
    return out


def verify(kind, plan, pieces, tree, legacy=False):
    """The pieces against the plan; returns them in the plan's order, or the problems."""
    problems = []
    want = {j['id']: j for j in plan}
    seen = collections.defaultdict(list)
    for e, d in pieces:
        i = e.get('id')
        if e.get('kind') != kind:
            problems.append(f"piece {i} ({d}): a piece of the kind {e.get('kind')}, not {kind}")
            continue
        if e.get('legacy') and not legacy:
            problems.append(f'piece {i} ({d}): a result of the old script, its tree is hearsay (--legacy takes it)')
        if e['tree'].get('plat') != tree['plat']:
            problems.append(f"piece {i} ({d}): of another tree, {str(e['tree'].get('commit'))[:8]} (plat {str(e['tree'].get('plat'))[:8]}), not {tree['commit'][:8]} (plat {tree['plat'][:8]})")
        if e.get('dirty') != []:
            problems.append(f"piece {i} ({d}): run on a changed tree: {lib.some(e.get('dirty') or ['not recorded'])}")
        if i not in want:
            problems.append(f'piece {i} ({d}): not in the plan of this run')
        elif e['spec'] != want[i]['spec']:
            problems.append(f"piece {i} ({d}): ran {json.dumps(e['spec'], ensure_ascii=False)[:200]}, the plan says {json.dumps(want[i]['spec'], ensure_ascii=False)[:200]}")
        seen[i].append((e, d))
    for i, xs in seen.items():
        if len(xs) > 1:
            problems.append(f"piece {i} is there {len(xs)} times: {', '.join(d for _, d in xs)}")
    gone = [i for i in want if i not in seen]
    if gone:
        problems.append(f'{len(gone)} of {len(want)} pieces are missing: {lib.some(gone, 40)}')
    if problems:
        return None, problems
    return [seen[j['id']][0] for j in plan], []


# ---- the folds without a harness of their own ----------------------------------------------------------------------------------

def result():
    return {'summary': None, 'problems': [], 'reds': [], 'notes': [], 'lines': [], 'extra': {}}


def add_counts(into, d):
    for k, v in (d or {}).items():
        into[k] = into.get(k, 0) + v


def fold_fuzz(pieces, whole, plat):
    r = result()
    per = {}
    for e, d in pieces:
        s, rep = e['spec'], lib.read_json(os.path.join(d, 'report.json'))
        at = f"{s['primitive']} [{s['first']}, {s['first'] + s['runs']})"
        ps = rep.get('primitives', [])
        if len(ps) != 1 or ps[0]['primitive'] != s['primitive'] or ps[0]['runs'] != s['runs']:
            r['problems'].append(f"piece {e['id']}: holds {[(p['primitive'], p['runs']) for p in ps]}, its order was {at}")
            continue
        p = ps[0]
        bad = p['crashes'] + p['hangs'] + p['invalid'] + len(p['bugs'])
        ended = p['ok'] + p['skipped'] + sum(p['refused'].values()) + p['crashes'] + p['hangs']
        t = rep['totals']
        if (t['crashes'], t['hangs'], t['invalid']) != (p['crashes'], p['hangs'], p['invalid']) or len(rep['bugs']) != len(p['bugs']):
            r['problems'].append(f"piece {e['id']}: its totals are not its primitive's counts")
        if p['failed'] != bad or len(p['failures']) != min(20, p['failed']) or (e['exit'] == 0) != (bad == 0):
            r['problems'].append(f"piece {e['id']}: exit {e['exit']}, {bad} bad inputs by its counts, {p['failed']} failed, {len(p['failures'])} listed: {(p['failures'] or [{}])[0].get('reason', '')[:160]}")
        if ended != p['runs']:
            r['problems'].append(f"piece {e['id']}: {ended} outcomes for {p['runs']} inputs")
        for f in p['failures']:
            r['reds'].append(f"{s['primitive']} #{f['index']} {f['kind']}: {f['reason'][:200]}")
        if p['failed'] > len(p['failures']):
            r['reds'].append(f"{at}: {p['failed'] - len(p['failures'])} more failures than the runner lists")
        m = per.setdefault(s['primitive'], {'runs': 0, 'crashes': 0, 'hangs': 0, 'invalid': 0, 'bugs': 0, 'ok': 0, 'skipped': 0, 'refused': {}, 'downgrades': 0, 'workLimitHits': 0, 'oracle': None, 'cpuS': 0.0})
        for k in ('runs', 'crashes', 'hangs', 'invalid', 'ok', 'skipped', 'downgrades', 'workLimitHits'):
            m[k] += p[k]
        m['bugs'] += len(p['bugs'])
        m['cpuS'] = round(m['cpuS'] + e['cpuS'], 1)
        add_counts(m['refused'], p['refused'])
        if p['oracle'] is not None:
            m['oracle'] = m['oracle'] or {'unattracted': 0, 'attracted': 0, 'refused': 0}
            add_counts(m['oracle'], {k: p['oracle'][k] for k in m['oracle']})
    asked = 1_000_000
    tree_prims = kinds.primitives(plat)
    for n in tree_prims:
        got = per.get(n, {}).get('runs', 0)
        if got < asked:
            r['reds'].append(f'{n}: {got} inputs, below its number {asked}')
    r['lines'] += ['| primitive | inputs | crashes | hangs | invalid | bugs | refused | skipped | without attraction / with | core h |', '|---|---|---|---|---|---|---|---|---|---|']
    for n, m in per.items():
        o = m['oracle']
        r['lines'].append(f"| {n} | {m['runs']} | {m['crashes']} | {m['hangs']} | {m['invalid']} | {m['bugs']} | {sum(m['refused'].values())} | {m['skipped']} | {str(o['unattracted']) + ' / ' + str(o['attracted']) if o else '-'} | {m['cpuS'] / 3600:.2f} |")
    r['notes'].append('work quantiles do not add up over slices: they stay those of the whole run at 10^4 (M0-k-04.json)')
    r['extra'] = {'primitives': per}
    return r


def read_vitest(e, d, r, filtered=False):
    """One vitest report held against itself and its exit: (file, name, status) of every test. Reds are named; a report that says
    less than its own tests do is a problem."""
    rep = lib.read_json(os.path.join(d, 'report.json'))
    out = []
    failed = passed = 0
    for t in rep['testResults']:
        f = t['name'].split('/plat/')[-1]
        fa = 0
        for a in t['assertionResults']:
            out.append((f, a['fullName'], a['status']))
            if a['status'] == 'failed':
                fa += 1
                r['reds'].append(f"{f} > {a['fullName'][:180]}: {(a.get('failureMessages') or [''])[0].splitlines()[0][:160] if a.get('failureMessages') else ''}")
            elif a['status'] == 'passed':
                passed += 1
        failed += fa
        if t['status'] != 'passed' and fa == 0:
            r['reds'].append(f"{f} > (the file itself) {str(t.get('message', ''))[:200]}")
        if t['status'] == 'passed' and fa > 0:
            r['problems'].append(f"piece {e['id']}: the file {f} says passed and holds {fa} failed tests")
        if t['status'] not in ('passed', 'failed'):
            r['problems'].append(f"piece {e['id']}: the file {f} ended as '{t['status']}'")
    if rep['numFailedTests'] != failed or rep['numPassedTests'] != passed:
        r['problems'].append(f"piece {e['id']}: its report counts {rep['numPassedTests']} passed and {rep['numFailedTests']} failed, its tests {passed} and {failed}")
    red = failed > 0 or any(t['status'] != 'passed' for t in rep['testResults'])
    if (e['exit'] == 0) != rep['success'] or (rep['success'] and red) or (e['exit'] != 0 and not red):
        r['problems'].append(f"piece {e['id']}: exit {e['exit']}, success {rep['success']}, {failed} failed tests ({'a red the exit hides' if red else 'a failure outside the tests; read its log'})")
    if passed + failed == 0:
        r['problems'].append(f"piece {e['id']}: no test ran")
    return out


def none_skipped(e, tests, r):
    out = [f'{f} > {n[:120]} ({st})' for f, n, st in tests if st not in ('passed', 'failed')]
    if out:
        r['problems'].append(f"piece {e['id']}: {len(out)} tests did not run: {lib.some(out, 5)}")


COUNTED = re.compile(r'^(?:B-FUZZ|fidelity property|mandatory chains|chains refused|arr/|arr-bands/)')
NUMBER = re.compile(r'(?<![\w.^⁰-⁹])\d+(?:\.\d+)?')


def printed(d):
    text = re.sub(r'\x1b\[[0-9;]*m', '', open(os.path.join(d, 'log.txt'), encoding='utf-8', errors='replace').read())
    return [line.strip() for line in text.split('\n') if COUNTED.match(line.strip())]


def fold_props(pieces, whole, plat):
    r = result()
    per = collections.defaultdict(lambda: {'seeds': [], 'runs': 0, 'tests': 0, 'cpuS': 0.0, 'wall': 0.0})
    names = {}
    for e, d in pieces:
        s = e['spec']
        if e['env'].get('PLAT_FUZZ_RUNS') != str(s['runs']) or e['env'].get('PLAT_FUZZ_SEED') != str(s['seed']):
            r['problems'].append(f"piece {e['id']}: ran with {e['env']}")
        every = read_vitest(e, d, r)
        none_skipped(e, every, r)
        tests = [(n, st) for f, n, st in every if f.endswith(s['file'])]
        ran = sorted(n for n, st in tests if st in ('passed', 'failed'))
        if not ran:
            r['problems'].append(f"piece {e['id']}: no test of {s['file']} ran")
        if names.setdefault(s['file'], ran) != ran:
            r['problems'].append(f"piece {e['id']}: ran other tests of {s['file']} than the seed before it")
        m = per[s['file']]
        m['seeds'].append(s['seed'])
        m['runs'] += s['runs']
        m['tests'] = len(ran)
        m['cpuS'] += e['cpuS']
        m['wall'] = max(m['wall'], e['wallS'])
        for line in printed(d):
            head = re.match(r'([^:]+): (\d+) (?:of \d+ )?([a-z]+)', line)   # the family and the number it says it drew
            if head:
                m.setdefault('printed', collections.Counter())[f'{head[1]}: {head[3]}'] += int(head[2])
    r['lines'] += ['| file | seeds | cases a property (its own size aside) | tests | core h | longest piece, s |', '|---|---|---|---|---|---|']
    for f in kinds.PROPS:
        m = per.get(f)
        if m is None or m['runs'] < REACHED['props']:
            r['reds'].append(f"{f}: {m['runs'] if m else 0} cases a property, below its number {REACHED['props']}")
        if m:
            r['notes'] += [f'{f} printed over all seeds: {k} {v}' + (f', BELOW {REACHED["props"]}' if v < REACHED['props'] else '') for k, v in m.get('printed', {}).items()]
            r['lines'].append(f"| {f} | {lib.some(m['seeds'], 30)} | {m['runs']} | {m['tests']} | {m['cpuS'] / 3600:.2f} | {m['wall']:.0f} |")
    r['notes'].append("a property that passes a size of its own (numRuns in its test: a replay, a fifth, a tenth) runs that size at each seed, not the number above; the printed counts say which")
    return r


OP = re.compile(r'^(arr|arr-bands)/([\w-]+): (?:seed (-?\d+) — )?(\d+) cases — drawn (\d+) \(unattracted (\d+), share [\d.]+; attracted (\d+)[^)]*\); passed (\d+) \+ (\d+)')


def fold_agree(pieces, whole, plat):
    r = result()
    per = {}
    for e, d in pieces:
        s = e['spec']
        if e['env'].get('PLAT_FUZZ_RUNS') != str(s['runs']) or e['env'].get('PLAT_FUZZ_SEED') != str(s['seed']):
            r['problems'].append(f"piece {e['id']}: ran with {e['env']}")
        none_skipped(e, read_vitest(e, d, r), r)
        got = collections.Counter()
        for line in printed(d):
            m = OP.match(line)
            if not m or m[2] not in kinds.AGREE[s['file']] or int(m[4]) != s['runs']:
                continue   # a pin's own line (one case), or a family of the test's own size
            if m[3] is not None and int(m[3]) != s['seed']:
                r['problems'].append(f"piece {e['id']}: {m[2]} drew at seed {m[3]}, its order was {s['seed']}")
            got[m[2]] += 1
            drawn, un, at, pu, pa = (int(m[k]) for k in range(5, 10))
            if un + at != drawn:
                r['problems'].append(f"piece {e['id']}: {m[2]} drew {drawn} cases, {un} without and {at} with attraction")
            if pu + pa != drawn and e['exit'] == 0:
                r['problems'].append(f"piece {e['id']}: {m[2]} passed {pu + pa} of {drawn} cases and the run says green")
            x = per.setdefault(m[2], {'cases': 0, 'drawn': 0, 'unattracted': 0, 'unattractedPass': 0, 'attracted': 0, 'attractedPass': 0, 'seeds': []})
            for k, v in zip(('cases', 'drawn', 'unattracted', 'attracted', 'unattractedPass', 'attractedPass'), (s['runs'], drawn, un, at, pu, pa)):
                x[k] += v
            x['seeds'].append(s['seed'])
        for op in kinds.AGREE[s['file']]:
            if got[op] != 1:
                r['problems'].append(f"piece {e['id']}: {op} printed its counts {got[op]} times")
    r['lines'] += ['| operation | cases | drawn | without attraction | of them agreeing | with attraction | agreeing |', '|---|---|---|---|---|---|---|']
    for op in (o for ops in kinds.AGREE.values() for o in ops):
        x = per.get(op)
        n = x['unattractedPass'] if x else 0
        if n < REACHED['agree']:
            r['reds'].append(f"{op}: {n} cases without attraction agree, below its number {REACHED['agree']}")
        if x:
            r['lines'].append(f"| {op} | {x['cases']} | {x['drawn']} | {x['unattracted']} | {x['unattractedPass']} | {x['attracted']} | {x['attractedPass']} |")
    r['extra'] = {'operations': per}
    return r


def fold_suite(pieces, whole, plat):
    r = result()
    listed = kinds.suite_files(plat)
    lost = sorted(set(kinds.disk_tests(plat)) - {f for _, f in listed})
    if lost:
        r['problems'].append(f'test files on disk that no vitest project runs: {lib.some(lost, 40)}')
    ran = collections.Counter()
    cells = {}
    per = collections.defaultdict(lambda: [0, 0, 0, 0, 0.0])   # files, red files, passed, failed, core s
    for e, d in pieces:
        s = e['spec']
        tests = read_vitest(e, d, r)
        files = sorted({f for f, _, _ in tests} | {t['name'].split('/plat/')[-1] for t in lib.read_json(os.path.join(d, 'report.json'))['testResults']})
        if files != sorted(s['files']):
            r['problems'].append(f"piece {e['id']}: ran {lib.some(files)}, its order was {lib.some(s['files'])}")
        if any(st == 'failed' for _, _, st in tests):
            # the suite runs without a seed of ours, so a red can be drawn again only with the one its log names
            with open(os.path.join(d, 'log.txt'), errors='replace') as f:
                seed = re.search(r"this run's seed is (-?\d+)", f.read())
            r['notes'].append(f"piece {e['id']} is red; its properties drew from " + (f'PLAT_FUZZ_SEED={seed[1]}: set it to draw the same cases' if seed else 'a seed its log does not name'))
        x = per[s['project']]
        x[2] += sum(st == 'passed' for _, _, st in tests)
        x[3] += sum(st == 'failed' for _, _, st in tests)
        x[4] += e['cpuS']
        if s['cell']:
            c = cells.setdefault((s['project'], s['files'][0]), {'all': set(), 'ran': collections.Counter(), 'reds': 0})
            c['all'] |= {n for _, n, _ in tests}
            c['ran'].update(n for _, n, st in tests if st in ('passed', 'failed'))
            c['reds'] += sum(st == 'failed' for _, _, st in tests)
        else:
            for f in files:
                ran[(s['project'], f)] += 1
                x[0] += 1
                x[1] += any(g == f and st == 'failed' for g, _, st in tests)
            skipped = [f'{f} > {n}' for f, n, st in tests if st not in ('passed', 'failed')]
            if skipped:
                r['notes'].append(f"skipped by the tests themselves: {lib.some(skipped, 6)}")
    for (project, f), c in cells.items():
        for n in sorted(c['all']):
            if c['ran'][n] != 1:
                r['problems'].append(f"{f} ({project}): the test '{n[:140]}' ran {c['ran'][n]} times over its cells")
        ran[(project, f)] += 1
        per[project][0] += 1
        per[project][1] += c['reds'] > 0
    chosen = [x for x in listed if 'projects' not in whole or x[0] in whole['projects'].split(',')]
    for x in chosen:
        if ran[x] != 1:
            r['problems'].append(f'{x[1]} ({x[0]}) ran {ran[x]} times')
    for x in ran:
        if x not in chosen:
            r['problems'].append(f'{x[1]} ({x[0]}) ran and is not on the list')
    if not r['problems'] and 'projects' not in whole:
        r['lines'].append(f'EVERY TEST FILE OF THE TREE RAN EXACTLY ONCE in each project that holds it: {len({f for _, f in listed})} files, {len(listed)} (project, file) pairs, {sum(f.endswith(".mjs") for _, f in listed)} of them .mjs.')
    r['lines'] += ['| project | files | red files | tests passed | failed | core h |', '|---|---|---|---|---|---|']
    for p, x in sorted(per.items()):
        r['lines'].append(f'| {p} | {x[0]} | {x[1]} | {x[2]} | {x[3]} | {x[4] / 3600:.2f} |')
    r['notes'] = list(dict.fromkeys(r['notes']))
    return r


def fold_cmd(pieces, whole, plat):
    r = result()
    r['lines'] += ['| command | run | exit | core s | wall s | last line |', '|---|---|---|---|---|---|']
    held = {}
    r['moved'] = []
    for e, d in pieces:
        c = kinds.COMMANDS[e['spec']['command']]
        text = re.sub(r'\x1b\[[0-9;]*m', '', open(os.path.join(d, 'log.txt'), encoding='utf-8', errors='replace').read())
        last = [x.strip() for x in text.split('\n') if x.strip() and 'ELIFECYCLE' not in x][-1:] or ['']
        if e['exit'] == 3 and 3 in c['ok']:
            r['notes'].append(f"{e['spec']['command']}: exit 3, incomplete here by design (four of the five legs are the Mac's)")
        elif e['exit'] != 0:
            r['reds'].append(f"{e['spec']['command']}: exit {e['exit']}: {last[0][:200]}")
        r['lines'].append(f"| {e['spec']['command']} | {c['run']} | {e['exit']} | {e['cpuS']:.0f} | {e['wallS']:.0f} | {last[0][:150].replace('|', '/')} |")
        if c.get('writes'):
            p = os.path.join(d, 'summary.json')
            if not os.path.isfile(p):
                r['problems'].append(f"piece {e['id']}: wrote no {c['writes']}")
                continue
            s = lib.read_json(p)
            for path in c['green']:
                v = s
                for k in path.split('.'):
                    v = v.get(k) if isinstance(v, dict) else None
                if v is not True:
                    (r['problems'] if e['exit'] == 0 else r['reds']).append(f"piece {e['id']}: exit {e['exit']}, and its summary says {path} {json.dumps(v)}")
            if lib.sha_file(p) != lib.sha_file(os.path.join(plat, c['writes'])):
                r['moved'].append(f"{c['writes']} differs from the committed one: it is to be landed")
            held.setdefault(c['writes'], []).append((e['spec']['command'], p))
    r['files'] = {}
    for w, xs in held.items():
        if len({lib.sha_file(p) for _, p in xs}) > 1:
            r['reds'].append(f"{w}: {' and '.join(n for n, _ in xs)} wrote different bytes")
        r['files'][w] = xs[0][1]
    r['moved'] = sorted(set(r['moved']))
    r['notes'] += r['moved']
    return r


FOLDS = {'fuzz': fold_fuzz, 'props': fold_props, 'agree': fold_agree, 'suite': fold_suite, 'cmd': fold_cmd}


def whole_of(kind, args, plan):
    if kind in ('fusion', 'site'):
        seeds = [s for j in plan for s in j['spec']['seeds']]
        if seeds != list(range(seeds[0], seeds[0] + len(seeds))):
            raise SystemExit(f'{kind}: a fold is over one unbroken range of seeds')
        return {'seeds': seeds, 'size': args.get('size', 'city')}
    if kind == 'edge':
        return {'seeds': int(args.get('seeds', 1000)), 'complete': 'fixtures' not in args}
    if kind == 'determinism':
        return {'seeds': [j['spec']['seed'] for j in plan], 'pairs': sum(j['spec']['pair'] for j in plan), 'checks': sum(j['spec']['check'] for j in plan),
                'legs': plan[0]['spec']['legs'], 'size': args.get('size', 'city')}
    return args


def by_harness(kind, pieces, whole, plat, tree, stamp):
    with tempfile.TemporaryDirectory() as t:
        a, b = os.path.join(t, 'in.json'), os.path.join(t, 'out.json')
        lib.write_json(a, {'files': [{'id': e['id'], 'spec': e['spec'], 'exit': None if e.get('legacy') else e['exit'], 'path': os.path.join(d, 'data.json')} for e, d in pieces], 'whole': whole, 'tree': tree['commit'], 'stamp': stamp})
        p = subprocess.run(kinds.TSX + [os.path.join(lib.HERE, 'fold.mts'), kind, plat, a, b], cwd=plat, env=lib.clean_env({'NODE_OPTIONS': '--max-old-space-size=12000'}), capture_output=True, text=True)
        if p.returncode != 0 or not os.path.exists(b):
            raise lib.Refusal([f'the harness could not read the pieces: {(p.stderr or p.stdout).strip()[-600:]}'])
        return lib.read_json(b)


def split_rerun(pieces, plan, kind, rerun, tree):
    """D3 (b): takes the re-run seeds' pieces of the new tree out of the heap and puts each record in its old piece's place."""
    new = rerun['newTree']
    if rerun['kind'] != kind or rerun['oldTree']['plat'] != tree['plat']:
        raise lib.Refusal([f"the re-run list is for {rerun['kind']} on plat {rerun['oldTree']['plat'][:8]}, not {kind} on {tree['plat'][:8]}"])
    if rerun.get('blind'):
        raise lib.Refusal(['the re-run list has blind spots, so the old records cannot stand: ' + '; '.join(rerun['blind'])])
    old, fresh, problems = [], {}, []
    looked = sorted(s for j in kinds.plan(kind, rerun['args'], None) for s in j['spec']['seeds'])
    if looked != sorted(s for j in plan for s in j['spec']['seeds']) or rerun['args'].get('size', 'city') != plan[0]['spec']['size']:
        problems.append(f"the re-run list was made over seeds {lib.short_ints(looked)} ({rerun['args'].get('size', 'city')}), not over the seeds of this fold")
    for e, d in pieces:
        if e['tree'].get('plat') != new['plat']:
            old.append((e, d))
            continue
        if e.get('dirty') != [] or e.get('kind') != kind or e.get('legacy'):
            problems.append(f"piece {e['id']} ({d}): not a clean {kind} piece of the new tree")
        for s in e['spec'].get('seeds', []):
            if s in fresh:
                problems.append(f'seed {s} of the re-run is there twice: {fresh[s][1]}, {d}')
            fresh[s] = (e, d)
            if s not in rerun['seeds']:
                problems.append(f"piece {e['id']} ({d}): seed {s} is not on the re-run list")
            if e['spec'].get('size') != plan[0]['spec']['size']:
                problems.append(f"piece {e['id']} ({d}): of the size {e['spec'].get('size')}")
    gone = [s for s in rerun['seeds'] if s not in fresh]
    if gone:
        problems.append(f"seeds on the re-run list without a piece of the new tree {new['commit'][:8]}: {lib.some(gone, 40)}")
    if problems:
        raise lib.Refusal(problems)
    return old, fresh


def scores(launches, at):
    """The calibrate records that stand around a piece in its own run: the last taken before it began and the first taken after it;
    where the container was restarted under it, the next launch's first one is the first after it."""
    k = max((i for i, x in enumerate(launches) if at and x['at'] <= at), default=None)
    if k is None:
        return {'before': None, 'after': None}
    later = [launches[k]['calibrateAfter']] + [v for x in launches[k + 1:] for v in (x['calibrateBefore'], x['calibrateAfter'])]
    return {'before': launches[k]['calibrateBefore'], 'after': next((v for v in later if v), None)}


def splice(pieces, fresh, kind, tmp):
    key = 'records' if kind == 'fusion' else 'results'

    def seed(x):
        return x['seed'] if kind == 'fusion' else x['record']['seed']
    out = []
    for e, d in pieces:
        hit = [s for s in e['spec']['seeds'] if s in fresh]
        if hit:
            data = lib.read_json(os.path.join(d, 'data.json'))
            for s in hit:
                theirs = [x for x in lib.read_json(os.path.join(fresh[s][1], 'data.json'))[key] if seed(x) == s]
                at = [i for i, x in enumerate(data[key]) if seed(x) == s]
                if len(theirs) != len(at):
                    raise lib.Refusal([f'seed {s}: {len(theirs)} new records for {len(at)} old ones'])
                for i, x in zip(at, theirs):
                    data[key][i] = x
            nd = os.path.join(tmp, 'spliced-' + e['id'])
            os.makedirs(nd)
            lib.write_json(os.path.join(nd, 'data.json'), data)
            d = nd
        out.append((e, d))
    return out


def fold(kind, args, tree, plat, sources, out, legacy=False, rerun=None, write=False, write_red=False):
    """The whole fold; returns the exit code. Everything it prints is also in <out>/section.md."""
    tree = lib.tree_of(tree)
    at = lib.tree_of('HEAD', cwd=plat)
    code_tree = lib.read_json(rerun)['newTree'] if rerun else tree
    problems = []
    if at['plat'] != code_tree['plat']:
        problems.append(f"the worktree {plat} stands on {at['commit'][:8]}, not on {code_tree['commit'][:8]}")
    if lib.dirty(plat):
        problems.append(f"the worktree is changed: {lib.some(lib.dirty(plat))}")
    os.makedirs(out, exist_ok=True)
    for n in ('summary.json', 'report.json', 'section.md', 'REFUSED.txt'):
        if os.path.exists(os.path.join(out, n)):
            os.remove(os.path.join(out, n))
    tmp = tempfile.mkdtemp(prefix='fold-')
    try:
        try:
            if problems:
                raise lib.Refusal(problems)
            plan = kinds.plan(kind, args, plat)
            whole = whole_of(kind, args, plan)
            runs = gather(sources, tmp)
            pieces, bad = lib.load_pieces([d for _, d in runs])
            fresh = {}
            if rerun:
                pieces, fresh = split_rerun(pieces, plan, kind, lib.read_json(rerun), tree)
            good, more = verify(kind, plan, pieces, tree, legacy)
            if bad or more:
                raise lib.Refusal(bad + more)
            stood = good
            if fresh:
                good = splice(good, fresh, kind, tmp)
            all_e = [e for e, _ in good] + [e for e, _ in {d: (e, d) for e, d in fresh.values()}.values()]
            stamp = {'tool': 'tools/session/gates/final/fold.py', 'tools': lib.tools_sha(), 'tree': tree['commit'], 'plat': tree['plat'], 'pieces': len(good),
                     'runs': sorted({e['run'] for e in all_e}), 'machines': sorted({e['machine'] for e in all_e}), 'legacy': legacy}
            if rerun:
                stamp['rerun'] = {'tree': code_tree['commit'], 'plat': code_tree['plat'], 'seeds': sorted(fresh)}
            r = FOLDS[kind](good, whole, plat) if kind in FOLDS else by_harness(kind, good, whole, plat, code_tree, stamp)
            if r['problems']:
                raise lib.Refusal(r['problems'])
            small = kind in kinds.BAR and not kinds.BAR[kind](whole)
            if small:
                r['reds'].append('the run is smaller than its bar: a trial, below its number')
        except lib.Refusal as x:
            text = f'REFUSED: {len(x.problems)} problem(s); nothing is folded.\n' + '\n'.join('- ' + p for p in x.problems) + '\n'
            with open(os.path.join(out, 'REFUSED.txt'), 'w', encoding='utf-8') as f:
                f.write(text)
            print(text)
            return 2
        code = 1 if r['reds'] else 0
        cpu = [e['cpuS'] for e in all_e if e['cpuS'] is not None]
        cal = []
        for n, d in runs:
            m = os.path.join(d, 'meta.json')
            if os.path.isfile(m):
                cal += [f"{n} {lib.score(x['calibrateBefore'])} -> {lib.score(x['calibrateAfter'])}" for x in lib.read_json(m)['launches']]
        wide = ' '.join([kind] + [f'{k}={v}' for k, v in sorted(args.items())])
        section = [f"## {RUN[kind]} {kind}, tree {tree['commit'][:8]}, {time.strftime('%Y-%m-%d', time.gmtime())}: {'RED' if code else 'GREEN ON ONE LEG OF FIVE, verdict incomplete' if kind == 'determinism' and r['summary']['verdict'] == 'incomplete' else 'GREEN'}", '',
                   f"- Command: `run.py <name> {tree['commit'][:8]} 3 {wide} part=i/{len(runs)}`, folded by `fold.py {wide}`; {len(good)} pieces, each there once, from {lib.some([n for n, _ in runs], 40)}.",
                   f"- Tree: commit {tree['commit']}, plat/ {tree['plat']}." + (' LEGACY pieces: the tree is the old run\'s own word, no file carries it.' if legacy else ''),
                   *([f"- Seeds {lib.short_ints(fresh) or '(none)'} run again on {code_tree['commit']} (plat/ {code_tree['plat']}) by the list {os.path.basename(rerun)}; all others stand from the tree above (D3 (b))."] if rerun else []),
                   f"- Machine: {', '.join(stamp['machines'])}; {sum(cpu) / 3600:.2f} core hours; calibrate, ms: {'; '.join(cal) or 'not recorded'}.",
                   f"- Exit {code}; pieces with an exit other than 0: {lib.some([e['id'] for e in all_e if e['exit'] != 0], 30) or 'none'}.",
                   f"- Reds: {len(r['reds']) or 'none'}" + ('.' if not r['reds'] else ':'), *[f'  - {x}' for x in r['reds'][:200]],
                   *([f"  - … and {len(r['reds']) - 200} more, all in report.json"] if len(r['reds']) > 200 else []), '', *r['lines'], '', *[f'- Note: {x}' for x in r['notes'][:40]], '']
        with open(os.path.join(out, 'section.md'), 'w', encoding='utf-8') as f:
            f.write('\n'.join(section))
        # what receipts.py makes its table from: each container's share, and for single commands each command's
        per = []
        for n, d in runs:
            root = os.path.realpath(d)
            mine = [(e, p) for e, p in [*stood, *{d: (e, d) for e, d in fresh.values()}.values()] if os.path.realpath(p).startswith(root + os.sep)]
            m = os.path.join(d, 'meta.json')
            launches = lib.read_json(m)['launches'] if os.path.isfile(m) else []
            for name, es in ([(e['spec']['command'], [e]) for e, _ in mine] if kind == 'cmd' else [(None, [e for e, _ in mine])]):
                if es:
                    per.append({'run': n, 'command': name, 'pieces': len(es), 'exits': sorted({e['exit'] for e in es}), 'cpuS': round(sum(e['cpuS'] or 0 for e in es), 1),
                                'wallS': round(sum(e['wallS'] or 0 for e in es), 1), 'started': min((e['started'] or '' for e in es)), 'ended': max((e['ended'] or '' for e in es)), 'machine': es[0]['machine'],
                                'calibrateBefore': [x['calibrateBefore'] for x in launches], 'calibrateAfter': [x['calibrateAfter'] for x in launches]})
        metas = {n: lib.read_json(os.path.join(d, 'meta.json'))['launches'] if os.path.isfile(os.path.join(d, 'meta.json')) else [] for n, d in runs}
        listed = []
        for n, d in runs:
            root = os.path.realpath(d)
            for e, p in stood:
                if os.path.realpath(p).startswith(root + os.sep):
                    listed.append({'id': e['id'], 'spec': e['spec'], 'run': e['run'], 'at': e['started'], 'commit': e['tree']['commit'], 'exit': e['exit'], 'cpuS': e['cpuS'], 'wallS': e['wallS'],
                                   'logSha256': e['files'].get('log.txt'), **scores(metas[n], e['started'])})
        lib.write_json(os.path.join(out, 'report.json'), {'pieces': listed, 'kind': kind, 'args': args, 'whole': whole, 'containers': per, 'stamp': stamp, 'exit': code, 'reds': r['reds'], 'notes': r['notes'], 'moved': r.get('moved', []), 'cpuS': round(sum(cpu), 1), **(r['extra'] or {})})
        files = dict(r.get('files') or {})
        if r['summary'] is not None:
            lib.write_json(os.path.join(out, 'summary.json'), r['summary'])
            # the committed files are two-space JSON; the harnesses write them so
            with open(os.path.join(out, 'summary.json'), 'w', encoding='utf-8') as f:
                f.write(json.dumps(r['summary'], indent=2, ensure_ascii=False) + '\n')
            files[f'docs/build/summaries/{SUMMARY[kind]}.json'] = os.path.join(out, 'summary.json')
        for w, p in files.items():
            if p != os.path.join(out, 'summary.json'):
                shutil.copy(p, os.path.join(out, os.path.basename(w)))
        print('\n'.join(section[:7 + min(len(r['reds']), 40)] + [''] + r['lines'][:60]))
        if write and (code == 0 or write_red):
            if small:
                print('not written: a run below its bar\'s size never writes the committed summary')
                return code
            for w, p in files.items():
                shutil.copy(p, os.path.join(plat, w))
                print(f'written: {w}')
        elif write:
            print('not written: the result is red (--write-red writes it all the same)')
        return code
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main(argv):
    kind, opts, args, sources, flags = argv[0], {}, {}, [], set()
    i = 1
    while i < len(argv):
        a = argv[i]
        if a in ('--tree', '--plat', '--out', '--rerun'):
            opts[a[2:]] = argv[i + 1]
            i += 1
        elif a in ('--legacy', '--write', '--write-red'):
            flags.add(a)
        elif a.startswith('--'):
            raise SystemExit(f'unknown option {a}')
        elif re.fullmatch(r'[a-z]+=.*', a):
            k, v = a.split('=', 1)
            if k == 'part':
                raise SystemExit('a fold takes no part=: it demands the whole run')
            args[k] = v
        else:
            sources.append(a)
        i += 1
    if not {'tree', 'plat', 'out'} <= set(opts) or not sources:
        raise SystemExit(__doc__)
    return fold(kind, args, opts['tree'], os.path.abspath(opts['plat']), sources, opts['out'], '--legacy' in flags, opts.get('rerun'), '--write' in flags, '--write-red' in flags)


if __name__ == '__main__':
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    sys.exit(lib.guarded(main, sys.argv[1:]))
