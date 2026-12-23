#!/usr/bin/env python3
"""test_final.py <commit> <worktree>/plat [prepare|check|same|limits ...]    the final runs' tools, shown to refuse.

prepare  makes one small run of each kind with run.py (about ten minutes on three workers), under $FINAL_SCRATCH, pushed to $FINAL_REMOTE,
         which must be a throwaway bare repository, never origin
check    each small run folds; then the four green lies in every kind, each to end in a refusal that names it: a piece missing, a piece
         twice, a piece of another tree, a red inside a green file (edited after sealing; edited and sealed again)
same     the folds of fusion, site and determinism against one run of the tree's own harness over the same seeds: equal but for times
limits   limits.py on planted cases
resume   a run killed in the middle goes on with what is missing; a container that lost its disk takes the pieces from the branch; a name
         that holds another run is refused; a job that always fails leaves an INCOMPLETE run that says which
rerun    D3 (b) done whole on a table that one seed reaches
receipts receipts.py on made-up folds
Without a word: all seven."""
import concurrent.futures as cf
import contextlib
import io
import json
import os
import shutil
import signal
import subprocess
import sys
import tempfile
import threading
import time

import fold
import kinds
import lib
import limits
import receipts
import run

ARGS = {'fusion': {'seeds': '1-3', 'size': 'test'}, 'site': {'seeds': '1-3', 'size': 'test'}, 'edge': {'fixtures': '50,57-61', 'seeds': '20', 'step': '10'},
        'fuzz': {'prims': 'snap,orient', 'runs': '2000', 'slice': '1000'}, 'props': {'files': 'num/exact.test.ts,geom/bfuzz.test.ts', 'runs': '1000', 'seeds': '1-2'},
        'agree': {'files': 'arr-bands/agreement-tilerings.test.ts,arr-booleans-buffers/agreement-booleans.test.ts', 'runs': '300', 'seeds': '1-2'},
        'determinism': {'seeds': '1-3', 'pairs': '1', 'checks': '1', 'size': 'test'}, 'cmd': {'jobs': 'scan,vendor-verify,skeleton,crosshost'}, 'suite': {'projects': 'tables,tools'}}
ONLY = [k for k in os.environ.get('ONLY', '').split(',') if k]   # some kinds alone
NAME = {'fusion': 'fus', 'site': 'sit', 'edge': 'edg', 'fuzz': 'fzs', 'props': 'pr', 'agree': 'ag', 'determinism': 'de', 'cmd': 'cm', 'suite': 'su'}


def run_folder(kind):
    return os.path.join(lib.SCRATCH, 'run-' + NAME[kind])


# ---- a red put into a green piece, by kind: (what, edit of the parsed file, words the refusal must hold) ----------------------------

def first(xs, f):
    return next(x for x in xs if f(x))


def red_fusion(d):
    d['records'][0]['hausdorff']['missCm'].append(99.5)   # a block 99.5 cm off, its count left at 0


def red_fusion2(d):
    d['records'][1]['refusals']['s8'] = 2


def red_site(d):
    r = d['results'][0]['record']
    r['stages']['S6'] = 'refused E_INVARIANT'


def red_edge(d):
    d['failures'].append('EP-00/planted at seed 7: threw planted')


def red_edge2(d):
    d['counts']['crash'] = 1


def red_fuzz(d):
    d['primitives'][0]['failures'].append({'primitive': 'x', 'index': 5, 'kind': 'invalid', 'reason': 'planted'})


def red_fuzz2(d):
    d['primitives'][0]['invalid'] = 1


def red_vitest(d):
    a = first((a for t in d['testResults'] for a in t['assertionResults']), lambda a: a['status'] == 'passed')
    a['status'] = 'failed'
    a['failureMessages'] = ['planted']


def red_vitest2(d):
    d['testResults'][0]['status'] = 'failed'


def red_det(d):
    r = first(d['crosshost']['runs'], lambda r: r['status'] == 'ran' and r['workers'] == 'on')
    c = r['cells'][0]
    k = first(c, lambda k: isinstance(c[k], str) and len(c[k]) >= 16)
    c[k] = c[k][:-1] + ('0' if c[k][-1] != '0' else '1')


def blocked_leg(d):
    r = first(d['crosshost']['runs'], lambda r: r['status'] == 'ran')
    r['status'] = 'blocked'
    r.pop('cells')


def red_skipped(d):
    a = first((a for t in d['testResults'] for a in t['assertionResults']), lambda a: a['status'] == 'passed')
    a['status'] = 'skipped'
    d['numPassedTests'] -= 1


def red_det2(d):
    r = first(d['crosshost']['runs'], lambda r: r['status'] == 'ran')
    r['cells'].pop()


REDS = {'fusion': ('data.json', [(red_fusion, 'distance of 99.5'), (red_fusion2, 'refusal census')]), 'site': ('data.json', [(red_site, 'stage S6')]),
        'edge': ('data.json', [(red_edge, 'planted'), (red_edge2, 'counts 1 failures')]), 'fuzz': ('report.json', [(red_fuzz, 'planted'), (red_fuzz2, '1 bad inputs')]),
        'props': ('report.json', [(red_vitest, 'failed'), (red_vitest2, 'exit 0'), (red_skipped, 'did not run')]), 'agree': ('report.json', [(red_vitest, 'failed'), (red_vitest2, 'exit 0'), (red_skipped, 'did not run')]),
        'suite': ('report.json', [(red_vitest, 'failed'), (red_vitest2, 'exit 0')]), 'determinism': ('data.json', [(red_det, 'its own cells say fail'), (red_det2, 'cells of'), (blocked_leg, "is 'blocked'")])}


def reseal(d):
    e = lib.read_json(os.path.join(d, 'piece.json'))
    e.pop('files')
    e.pop('schema')
    lib.seal(d, e)


def case(kind, tree, plat, plant):
    """Copies the run, plants, folds: (exit code, all that was printed)."""
    t = tempfile.mkdtemp(prefix='case-')
    try:
        a = os.path.join(t, 'a')
        shutil.copytree(os.path.join(run_folder(kind), 'pieces'), os.path.join(a, 'pieces'))
        shutil.copy(os.path.join(run_folder(kind), 'meta.json'), a)
        more = plant(a, t) or []
        p = subprocess.run([sys.executable, os.path.join(lib.HERE, 'fold.py'), kind, '--tree', tree, '--plat', plat, '--out', os.path.join(t, 'out'), *[f'{k}={v}' for k, v in ARGS[kind].items()], a, *more], capture_output=True, text=True)
        wrote = [n for n in ('summary.json', 'section.md', 'report.json') if os.path.exists(os.path.join(t, 'out', n))]
        return p.returncode, p.stdout + p.stderr, wrote
    finally:
        shutil.rmtree(t, ignore_errors=True)


def cases_of(kind):
    """(name, plant, the exit asked for, words the output must hold)."""
    ids = sorted(os.listdir(os.path.join(run_folder(kind), 'pieces')))
    x = ids[len(ids) // 2]

    def piece(a, i=x):
        return os.path.join(a, 'pieces', i)

    def missing(a, t):
        shutil.rmtree(piece(a))

    def twice(a, t):
        shutil.copytree(piece(a), os.path.join(t, 'b', 'pieces', x))
        return [os.path.join(t, 'b')]

    def twice_renamed(a, t):
        shutil.copytree(piece(a), piece(a, 'zz-copy'))

    def swapped(a, t):
        # another piece's files under this piece's order: nothing missing, one twice, by the envelopes all well
        y = first(ids, lambda i: i != x)
        for n in os.listdir(piece(a)):
            if n != 'piece.json':
                os.remove(os.path.join(piece(a), n))
        for n in os.listdir(piece(a, y)):
            if n != 'piece.json':
                shutil.copy(os.path.join(piece(a, y), n), piece(a))
        reseal(piece(a))

    def edit_envelope(f):
        def go(a, t):
            p = os.path.join(piece(a), 'piece.json')
            e = lib.read_json(p)
            f(e)
            lib.write_json(p, e)
        return go

    def other_tree(e):
        e['tree'] = {'commit': 'a' * 40, 'plat': 'b' * 40}

    def was_dirty(e):
        e['dirty'] = [' M plat/packages/kernel/src/index.ts']

    def unsealed(a, t):
        os.remove(os.path.join(piece(a), 'piece.json'))
    out = [('whole', lambda a, t: None, None, ''), ('missing', missing, 2, x), ('twice', twice, 2, x + ' is there 2 times'), ('twice, renamed', twice_renamed, 2, x + ' is there 2 times'),
           ('other tree', edit_envelope(other_tree), 2, 'of another tree, aaaaaaaa'), ('changed tree', edit_envelope(was_dirty), 2, 'run on a changed tree'), ('never ended', unsealed, 2, 'without an envelope')]
    if kind not in ('cmd',):
        out.append(('files of another piece', swapped, 2, x))
    if kind in REDS:
        name, plants = REDS[kind]
        for i, (f, words) in enumerate(plants):
            # a piece that holds what the plant needs
            def go(a, t, f=f, seal=True):
                for k in ids:
                    p = os.path.join(piece(a, k), name)
                    d = lib.read_json(p)
                    try:
                        f(d)
                    except (StopIteration, KeyError, IndexError):
                        continue
                    lib.write_json(p, d)
                    if seal:
                        reseal(piece(a, k))
                    return
                raise SystemExit(f'{kind}: nowhere to plant {f.__name__}')
            out.append((f'red in a green file ({f.__name__})', go, 2, words))
            if i == 0:
                out.append(('the same, not sealed again', lambda a, t, go=go: go(a, t, seal=False), 2, 'not the one it was sealed with'))
    if kind == 'cmd':
        def red_exit(a, t):
            p = os.path.join(piece(a, 'cmd-skeleton'), 'summary.json')
            d = lib.read_json(p)
            d['bar']['pass'] = False
            lib.write_json(p, d)
            reseal(piece(a, 'cmd-skeleton'))
        out.append(('red in a green file', red_exit, 2, 'bar.pass false'))
    return out


def check(tree, plat):
    todo = [(k, *c) for k in (ONLY or ARGS) for c in cases_of(k)]
    bad = 0
    with cf.ThreadPoolExecutor(int(os.environ.get('JOBS', 4))) as ex:
        got = list(ex.map(lambda c: case(c[0], tree, plat, c[2]), todo))
    for (kind, name, _, want, words), (code, text, wrote) in zip(todo, got):
        if want is None:   # the whole run: green, or red only for being small
            small = [x for x in text.split('\n') if x.startswith('  - ') and 'below its number' not in x]
            ok = code in (0, 1) and 'section.md' in wrote
            print(f"{'ok ' if ok else 'BAD'} {kind}: whole -> exit {code}" + (f"; its own reds: {small[:3]}" if small else ''))
        else:
            ok = code == want and words in text and not wrote
            print(f"{'ok ' if ok else 'BAD'} {kind}: {name} -> exit {code}" + ('' if ok else f'; wanted {want} and {words!r}, wrote {wrote}: {text[-700:]}'))
        bad += not ok
    print(f'{len(todo)} cases, {bad} bad')
    return bad


def same(tree, plat):
    """One run of the tree's own harness over the same seeds, against the fold of the pieces."""
    cli = kinds.CLI + ['harness']
    order = {'fusion': (cli + ['fusion', '--seeds', '3', '--frame-ha', '900', '--walled-ha', '30', '--workers', '1'], 'fusion/report.json'),
             'site': (cli + ['site', '--seeds', '3', '--size', 'test', '--workers', '1'], 'site-spike.json'),
             'determinism': (cli + ['determinism', '--seeds', '1..3', '--pairs', '1', '--checks', '1', '--size', 'test', '--legs', 'node-x64-rosetta', '--no-timing', '--jobs', '1'], 'determinism-spike.json')}

    def one(kind):
        argv, name = order[kind]
        with tempfile.TemporaryDirectory() as t:
            p = subprocess.run(argv, cwd=plat, env=lib.clean_env({'PLAT_BENCH_OUT': t}), capture_output=True, text=True)
            f = [os.path.join(a, x) for a, _, fs in os.walk(t) for x in fs if os.path.join(a, x).endswith(name)]
            if not f:
                return kind, False, f'the harness left no {name}: exit {p.returncode} {(p.stdout + p.stderr)[-300:]}'
            theirs = lib.read_json(f[0])
            o = os.path.join(t, 'out')
            with contextlib.redirect_stdout(io.StringIO()):
                code = fold.fold(kind, ARGS[kind], tree, plat, [run_folder(kind)], o)
            if code == 2:
                return kind, False, 'the fold refused: ' + open(os.path.join(o, 'REFUSED.txt')).read()[:300]
            ours = lib.read_json(os.path.join(o, 'report.json'))
            ours = ours.get('asRun', ours.get('report'))
            return kind, ours == theirs, f'{len(json.dumps(theirs))} characters of report, the harness exit {p.returncode}, the fold exit {code}'
    with cf.ThreadPoolExecutor(3) as ex:
        res = list(ex.map(one, order))
    for kind, ok, say in res:
        print(f"{'ok ' if ok else 'BAD'} {kind}: the fold of 3 pieces is the one run's report, value for value ({say})")
    return sum(not ok for _, ok, _ in res)


def table_tree(tree, change):
    """A throwaway commit on `tree` whose workLimits.json is changed (and, with it, any other file); no branch holds it."""
    with tempfile.TemporaryDirectory() as t:
        env = {**os.environ, 'GIT_INDEX_FILE': os.path.join(t, 'idx'), 'GIT_AUTHOR_NAME': 'trial', 'GIT_AUTHOR_EMAIL': 'trial@localhost', 'GIT_COMMITTER_NAME': 'trial', 'GIT_COMMITTER_EMAIL': 'trial@localhost'}

        def g(*a, inp=None):
            return subprocess.run(['git', '-C', lib.REPO, *a], env=env, input=inp, capture_output=True, text=True, check=True).stdout.strip()
        g('read-tree', tree)
        for path, f in change.items():
            b = g('hash-object', '-w', '--stdin', inp=f(lib.git('show', f'{tree}:{path}')))
            g('update-index', '--cacheinfo', f'100644,{b},{path}')
        return g('commit-tree', g('write-tree'), '-p', tree, '-m', 'trial: a changed table')


LIMITS = 'plat/packages/tables/data/workLimits.json'


def set_law(**laws):
    def f(text):
        d = json.loads(text)
        for c, (per, floor) in laws.items():
            r = d['rows'][c.replace('__', '.')]
            r['perUnit']['value'], r['floor']['value'] = per, floor
        return json.dumps(d, indent=2)
    return f


def ask(argv):
    b = io.StringIO()
    with contextlib.redirect_stdout(b):
        code = limits.main(argv)
    return code, b.getvalue()


def tight_candidates(tree):
    """A coefficient of cut.candidates that lies between the largest seed's need and the next one's."""
    src = os.path.join(run_folder('fusion'), 'pieces')
    recs = [r for n in sorted(os.listdir(src)) for r in lib.read_json(os.path.join(src, n, 'data.json'))['records']]
    law = json.loads(lib.git('show', f'{tree}:{LIMITS}'))['rows']['cut.candidates']
    ratio = {}
    for r in recs:
        for x in r['work']:
            if x['counter'] == 'cut.candidates':
                n = (x['limit'] - law['floor']['value']) / law['perUnit']['value']
                ratio[r['seed']] = max(ratio.get(r['seed'], 0), x['work'] / (1 + n))
    order = sorted(ratio, key=ratio.get)
    k = (ratio[order[-1]] + ratio[order[-2]]) / 2   # between the largest seed and the next
    return k, ratio, order


def planted_limits(tree):
    """A table one seed's work is over, and the ways a list could be short."""
    k, ratio, order = tight_candidates(tree)
    src = os.path.join(run_folder('fusion'), 'pieces')
    tight = table_tree(tree, {LIMITS: set_law(cut__candidates=(k, k))})
    exact = table_tree(tree, {LIMITS: set_law(cut__candidates=(ratio[order[-1]], ratio[order[-1]]))})
    kernel = table_tree(tree, {LIMITS: set_law(insert__points=(0.01, 0.01), insert__attractQueries=(0.01, 0.01), insert__placementCandidates=(0.01, 0.01), insert__crossings=(0.01, 0.01), tx__facesWalked=(0.01, 0.01))})
    skeleton = table_tree(tree, {LIMITS: set_law(skeleton__events=(9, 65))})
    source = table_tree(tree, {LIMITS: set_law(cut__candidates=(k, k)), 'plat/packages/layout/src/index.ts': lambda s: s + '\n// changed\n'})
    bad = 0
    base = ['fusion', '--old', tree]
    args = ['seeds=1-3', 'size=test']
    with tempfile.TemporaryDirectory() as t:
        out = os.path.join(t, 'l.json')

        def tell(name, ok, text):
            nonlocal bad
            bad += not ok
            print(f"{'ok ' if ok else 'BAD'} limits: {name}" + ('' if ok else ': ' + text[-900:]))
        c, s = ask([*base, '--new', tight, '--out', out, *args, src])
        tell(f'a table between two seeds lists seed {order[-1]} alone', c in (0, 1) and lib.read_json(out)['seeds'] == [order[-1]], s)
        c, s = ask([*base, '--new', exact, '--out', out, *args, src])
        tell('a batch exactly at its new limit is on the list', c in (0, 1) and order[-1] in lib.read_json(out)['seeds'], s)
        c, s = ask([*base, '--new', kernel, '--out', out, *args, src])
        x = lib.read_json(out) if c != 2 else {'hits': [], 'seeds': []}
        tell('kernel limits cut to nothing hit every seed, in S8 too', x['seeds'] == [1, 2, 3] and any(h['stage'] == 'S8' and h['counter'] == 'kernel batch' for h in x['hits']) and c == 1, s)
        c, s = ask([*base, '--new', skeleton, '--out', out, *args, src])
        tell('a changed row no record speaks of is refused by name', c == 2 and 'skeleton.events' in s and not os.path.exists(out), s)
        c, s = ask([*base, '--new', source, '--out', out, *args, src])
        tell('a new tree with a changed source is refused by name', c == 2 and 'packages/layout/src/index.ts' in s and not os.path.exists(out), s)

        def planted(name, edit, words):
            a = os.path.join(t, name.replace(' ', '-'))
            shutil.copytree(src, a)
            p = os.path.join(a, sorted(os.listdir(a))[1])
            edit(p)
            c, s = ask([*base, '--new', tight, '--out', out, *args, a])
            tell(name, c == 2 and words in s and not os.path.exists(out), s)

        def data(f):
            def go(p):
                q = os.path.join(p, 'data.json')
                d = lib.read_json(q)
                f(d)
                lib.write_json(q, d)
                reseal(p)
            return go
        planted('a missing piece', shutil.rmtree, 'missing')
        planted('records without the rows of a stage', data(lambda d: [r.__setitem__('work', [x for x in r['work'] if x['stage'] != 'S8']) for r in d['records']]), 'cut.candidates')
        planted("records without S8's batches", data(lambda d: d.pop('s8')), 'S8')
        planted("S8's batches emptied", data(lambda d: [x.update(batches=[]) for x in d['s8']]), 'S8')
        # the pass itself made under the tight table: a run it cut shows only the work up to the cut, and a wider table frees it
        cut = os.path.join(lib.SCRATCH, 'run-fustight')
        if os.path.isdir(cut):
            was = lib.read_json(os.path.join(cut, 'meta.json'))['what']['tree']['commit']
            c, s = ask(['fusion', '--old', was, '--new', table_tree(was, {LIMITS: set_law(cut__candidates=(1e6, 1e6))}), '--out', out, *args, os.path.join(cut, 'pieces')])
            tell('a seed the old table had cut is on the list of a wider one', c in (0, 1) and lib.read_json(out)['seeds'] == [order[-1]], s)
        planted('kernel rows cut short', data(lambda d: d['records'][0]['stageRows'].pop(0)), 'whole batches')
    return bad


def prepare(tree):
    if 'github' in lib.git('remote', 'get-url', lib.REMOTE, check=False) or lib.REMOTE == 'origin':
        raise SystemExit('set FINAL_REMOTE to a throwaway bare repository first')
    bad = 0
    for kind, name in NAME.items():
        p = subprocess.run([sys.executable, os.path.join(lib.HERE, 'run.py'), name, tree, '3', kind, *[f'{k}={v}' for k, v in ARGS[kind].items()]], capture_output=True, text=True)
        print(f"{'ok ' if p.returncode == 0 else 'BAD'} run {name} ({kind}): exit {p.returncode}")
        bad += p.returncode != 0
    return bad


def rerun(tree):
    """D3 (b) for once done whole: a table that one seed reaches; all three seeds derived again under it; the seeds limits.py leaves out are
    the same to the byte, the list's seed is not; and the fold takes the list's seed from the new tree and no other."""
    src = os.path.join(run_folder('fusion'), 'pieces')
    k = tight_candidates(tree)[0]
    new = table_tree(tree, {LIMITS: set_law(cut__candidates=(k, k))})
    subprocess.run(['git', '-C', lib.REPO, 'push', '-q', lib.REMOTE, ':refs/heads/wip/run-fustight'], capture_output=True)
    home = os.path.join(lib.SCRATCH, 'run-fustight')
    subprocess.run(['git', '-C', lib.REPO, 'worktree', 'remove', '--force', os.path.join(home, 'wt')], capture_output=True)
    shutil.rmtree(home, ignore_errors=True)
    r = subprocess.run([sys.executable, os.path.join(lib.HERE, 'run.py'), 'fustight', new, '3', 'fusion', 'seeds=1-3', 'size=test'], capture_output=True, text=True)
    bad = 0

    def tell(name, ok, text=''):
        nonlocal bad
        bad += not ok
        print(f"{'ok ' if ok else 'BAD'} rerun: {name}" + ('' if ok else ': ' + str(text)[-900:]))
    tell('three seeds derived under the tight table', r.returncode == 0, r.stdout + r.stderr)
    if r.returncode != 0:
        return bad

    def records(top, seed):
        d = lib.read_json(os.path.join(top, f'fusion-{seed:05d}-001', 'data.json'))['records']
        for x in d:   # what is a clock's, or the limit itself and the count read back from it
            x.pop('stampsMs')
            x['work'] = [[y['counter'], y['stage'], y['work']] for y in x['work']]
        return d
    with tempfile.TemporaryDirectory() as t:
        out, plat = os.path.join(t, 'l.json'), os.path.join(home, 'wt', 'plat')
        c, s = ask(['fusion', '--old', tree, '--new', new, '--out', out, 'seeds=1-3', 'size=test', src])
        listed = lib.read_json(out)['seeds']
        moved = [s for s in (1, 2, 3) if records(src, s) != records(os.path.join(home, 'pieces'), s)]
        tell(f'the seeds that moved, {moved}, are on the list {listed}, and the list is not everything', moved and set(moved) <= set(listed) and len(listed) < 3, s)
        only = os.path.join(t, 'new')
        for s in listed:
            shutil.copytree(os.path.join(home, 'pieces', f'fusion-{s:05d}-001'), os.path.join(only, f'fusion-{s:05d}-001'))

        def go(*sources):
            p = subprocess.run([sys.executable, os.path.join(lib.HERE, 'fold.py'), 'fusion', '--tree', tree, '--rerun', out, '--plat', plat, '--out', os.path.join(t, 'o'), 'seeds=1-3', 'size=test', *sources], capture_output=True, text=True)
            return p.returncode, p.stdout + p.stderr
        c, s = go(src, only)
        x = lib.read_json(os.path.join(t, 'o', 'summary.json')) if c != 2 else {}
        tell('the fold over both trees stands and names both', c in (0, 1) and x['stamp']['rerun']['seeds'] == listed and new[:8] in s, s)
        c, s = go(src)
        tell("without the list's seed it is refused", c == 2 and 'without a piece of the new tree' in s, s)
        ask(['fusion', '--old', tree, '--new', new, '--out', out + '2', 'seeds=1-2', 'size=test', *[os.path.join(t, 'two')]]) if shutil.copytree(src, os.path.join(t, 'two'), ignore=lambda d, n: ['fusion-00003-001']) else None
        full, short = out, out + '2'
        shutil.copy(out, out + '1')
        shutil.copy(short, full)
        c, s = go(src)
        tell('a list made over fewer seeds than the fold is refused', c == 2 and 'was made over seeds 1-2' in s, s)
        shutil.copy(out + '1', full)
        c, s = go(src, os.path.join(home, 'pieces'))
        tell('a new piece the list does not ask for is refused', c == 2 and 'not on the re-run list' in s, s)
    return bad


def planted_receipts(tree, plat):
    """The receipts on made-up folds of the bar's size: the form M0-t-00 S3 reads, the tiling, and what must be refused or said."""
    t0 = lib.tree_of(tree)
    host = {'cpu': 'made up', 'cores': 4}

    def cal(x):
        return {'score': x, 'scores': [x], 'version': 1, 'host': host, 'at': 'x'}
    names = ['constructive-set', 'bentcut-nightly', 'bentcut-fcut', 'crosshost', 'ladder-units']

    def made(kind, args, whole):
        """A fold over two containers, 20 -> 22 ms and 40 -> 44 ms; every piece ran 10 s."""
        ps = [{'id': j['id'], 'spec': j['spec'], 'run': f'final-{kind}-{i % 2}', 'at': '2026-01-01T00:00:00Z', 'commit': t0['commit'], 'exit': 3 if j['spec'].get('command') == 'crosshost' else 0, 'cpuS': 10.0, 'wallS': 11.0,
               'logSha256': 'e' * 64, 'before': cal(20.0 * (1 + i % 2)), 'after': cal(22.0 * (1 + i % 2))} for i, j in enumerate(kinds.plan(kind, args, plat))]
        groups = [(p['run'], p['spec']['command'], [p]) for p in ps] if kind == 'cmd' else [(r, None, [p for p in ps if p['run'] == r]) for r in sorted({p['run'] for p in ps})]
        return {'kind': kind, 'args': args, 'whole': whole, 'stamp': {'tree': t0['commit'], 'plat': t0['plat'], 'legacy': False}, 'reds': [], 'notes': [], 'exit': 0, 'pieces': ps,
                'containers': [{'run': r, 'command': c, 'pieces': len(xs), 'exits': sorted({x['exit'] for x in xs}), 'cpuS': 10.0 * len(xs), 'wallS': 11.0 * len(xs), 'started': 'x', 'ended': 'x', 'machine': 'made up',
                                'calibrateBefore': [xs[0]['before']], 'calibrateAfter': [xs[0]['after']]} for r, c, xs in groups]}
    seeds = {'fusion': '1-1000', 'site': '1-200', 'determinism': '1-100'}
    good = {k: made(k, {'seeds': v}, {'seeds': lib.parse_ints(v), 'size': 'city', **({'pairs': 20, 'checks': 2, 'legs': ['node-x64-rosetta']} if k == 'determinism' else {})}) for k, v in seeds.items()}
    good.update(edge=made('edge', {}, {'seeds': 1000, 'complete': True}), fuzz=made('fuzz', {}, {}), cmd=made('cmd', {'jobs': ','.join(names)}, {}))

    def go(edit):
        d = json.loads(json.dumps(good))
        edit(d)
        with tempfile.TemporaryDirectory() as t:
            for k, v in d.items():
                os.makedirs(os.path.join(t, k))
                lib.write_json(os.path.join(t, k, 'report.json'), v)
            b, o = io.StringIO(), os.path.join(t, 'out')
            with contextlib.redirect_stdout(b):
                code = receipts.main(['--plat', plat, '--out', o, *[os.path.join(t, k) for k in d]])
            p = os.path.join(o, 'sections.json')
            return code, b.getvalue(), lib.read_json(p) if os.path.exists(p) else None
    bad = 0

    def tell(name, ok, text):
        nonlocal bad
        bad += not ok
        print(f"{'ok ' if ok else 'BAD'} receipts: {name}" + ('' if ok else ': ' + str(text)[-900:]))

    def job(s, tier, start):
        return next(j for j in s[tier]['jobs'] if j['name'].startswith(start))
    code, text, s = go(lambda d: None)
    tell('the form of the contract, name for name', s and all(list(x) == ['receipt', 'manifestDigest', 'foldedAt', 'foldSha256', 'jobs'] and x['receipt'] == 'jobs' and all(x.values()) for x in s.values())
         and all(list(j) == ['name', 'item', 'parts'] and j['parts'] and all(list(x) == ['part', 'size', 'pieces'] for x in j['parts'])
                 and all(list(p) == ['first', 'count', 'run', 'at', 'host', 'commit', 'exit', 'missing', 'calibrateVersion', 'calibrate', 'cpuMs', 'wallMs', 'logSha256'] for x in j['parts'] for p in x['pieces']) for t in s.values() for j in t['jobs']), text)
    if not s:
        return bad
    sizes = {n: {x['part']: x['size'] for x in job(s, 'milestone', n)['parts']} for n in ('fusion', 'site', 'determinism', 'edge', 'B-FUZZ', 'F-CUT')}
    tell('parts and sizes', list(sizes['fusion'].values()) == [1000] and list(sizes['site'].values()) == [200] and list(sizes['determinism'].values()) == [100] and list(sizes['edge'].values()) == [72000]
         and len(sizes['B-FUZZ']) == 25 and sizes['B-FUZZ']['constructive set'] == 1 and sizes['B-FUZZ']['kerb'] == 1_000_000 and list(sizes['F-CUT'].values()) == [1], sizes)
    p = job(s, 'nightly', 'fusion')['parts'][0]['pieces']
    tell('each piece keeps its own two scores', p[0]['first'] == 0 and p[0]['calibrate'] == {'before': 20.0, 'after': 22.0} and p[1]['calibrate'] == {'before': 40.0, 'after': 44.0} and p[0]['cpuMs'] == 10000, p[:2])
    tell('the legs that did not run are named', all(q['missing'] == receipts.OTHER_LEGS for n in ('cross-host', 'determinism') for x in job(s, 'nightly', n)['parts'] for q in x['pieces']) and 'cross-host run incomplete' in text, text)
    code, _, s = go(lambda d: d['fusion']['pieces'][1].update(after=None))
    q = job(s, 'nightly', 'fusion')['parts'][0]['pieces'][1] if s else {}
    tell('a score that is missing is null, not a guess', q.get('calibrate') == {'before': 40.0, 'after': None}, q)
    code, text, s = go(lambda d: d['edge'].update(reds=['EP-01 at seed 5: threw']))
    tell('a red fold is red in the table', code == 1 and 'edge-suite (1 000 seeds) red (1)' in text, text)
    for name, edit, words in [('a job without evidence', lambda d: d.pop('site'), 'site spike'), ('a command without evidence', lambda d: [d['cmd'][k].pop(2) for k in ('containers', 'pieces')], 'F-CUT'),
                              ('two trees', lambda d: d['edge']['stamp'].update(plat='b' * 40, tree='a' * 40), 'aaaaaaaa'), ('a D3 (b) fold', lambda d: d['fusion']['stamp'].update(rerun={'tree': 'c' * 40}), 'cccccccc'),
                              ('999 seeds', lambda d: d['fusion']['whole']['seeds'].pop(), "not the bar's size"), ('legacy pieces', lambda d: d['edge']['stamp'].update(legacy=True), 'legacy'),
                              ('a gap', lambda d: d['fusion']['pieces'].pop(7), 'nothing from 7 to 8'), ('an overlap', lambda d: d['fuzz']['pieces'].append(d['fuzz']['pieces'][0]), 'twice'),
                              ('a primitive too few', lambda d: d['fuzz'].update(pieces=[p for p in d['fuzz']['pieces'] if p['spec']['primitive'] != 'kerb']), 'kerb')]:
        code, text, s = go(edit)
        tell(name + ' is refused', code == 2 and words in text and s is None, text)
    return bad


def resume(tree):
    argv = [sys.executable, os.path.join(lib.HERE, 'run.py'), 'kill', tree, '1', 'fuzz', 'prims=snap,orient', 'runs=3000', 'slice=1000']
    home = os.path.join(lib.SCRATCH, 'run-kill')
    bad = 0

    def tell(name, ok, text=''):
        nonlocal bad
        bad += not ok
        print(f"{'ok ' if ok else 'BAD'} resume: {name}" + ('' if ok else ': ' + text[-700:]))

    def sealed():
        d = os.path.join(home, 'pieces')
        return {n: os.path.getmtime(os.path.join(d, n, 'piece.json')) for n in os.listdir(d)} if os.path.isdir(d) else {}

    def forget():
        subprocess.run(['git', '-C', lib.REPO, 'worktree', 'remove', '--force', os.path.join(home, 'wt')], capture_output=True)
        shutil.rmtree(home, ignore_errors=True)
    forget()
    subprocess.run(['git', '-C', lib.REPO, 'push', '-q', lib.REMOTE, ':refs/heads/wip/run-kill'], capture_output=True)
    p = subprocess.Popen(argv, stdout=subprocess.DEVNULL, start_new_session=True)
    while len(sealed()) < 2 and p.poll() is None:
        time.sleep(0.2)
    os.killpg(p.pid, signal.SIGKILL)   # the driver; its job runs in a session of its own, as after a real kill it is gone with the machine
    p.wait()
    before = sealed()
    r = subprocess.run(argv, capture_output=True, text=True)
    after = sealed()
    tell(f'killed after {len(before)} of 6 pieces, it runs the others and no piece twice', 2 <= len(before) < 6 and r.returncode == 0 and len(after) == 6 and all(after[n] == t for n, t in before.items()) and 'COMPLETE' in r.stdout, r.stdout + r.stderr)
    forget()
    r = subprocess.run(argv, capture_output=True, text=True)
    tell('with its disk lost, it takes all six from the branch and runs none', r.returncode == 0 and 'taken up from' in r.stdout and '6 jobs, 0 to run' in r.stdout, r.stdout + r.stderr)
    forget()
    r = subprocess.run([*argv[:-2], 'runs=4000', 'slice=1000'], capture_output=True, text=True)
    tell('the same name with other arguments is refused', r.returncode == 1 and 'is taken' in r.stdout, r.stdout + r.stderr)
    forget()
    c = lib.git('commit-tree', lib.git('rev-parse', tree + '^{tree}'), '-m', 'a result of another tool')
    lib.git('push', '-q', '--force', lib.REMOTE, f'{c}:refs/heads/wip/run-kill')
    r = subprocess.run(argv, capture_output=True, text=True)
    tell('a branch of another tool is refused, not overwritten', r.returncode == 1 and 'another tool' in r.stdout and lib.git('ls-remote', lib.REMOTE, 'refs/heads/wip/run-kill').startswith(c), r.stdout + r.stderr)
    lib.git('push', '-q', lib.REMOTE, ':refs/heads/wip/run-kill')
    forget()
    argv[6:] = ['fixtures=61,999', 'seeds=5', 'step=5']
    argv[5] = 'edge'
    r = subprocess.run(argv, capture_output=True, text=True)
    tell('a job that cannot run leaves an INCOMPLETE run that names it', r.returncode == 1 and 'INCOMPLETE: 1 of 2' in r.stdout and 'edge-999-00000 (exit 1)' in r.stdout, r.stdout + r.stderr)
    lib.git('push', '-q', lib.REMOTE, ':refs/heads/wip/run-kill')
    forget()
    return bad


def small(tree, plat):
    """Faults that need no run: a command that writes nothing, a red inside a ladder, a write below the bar's size, a move into the tree, an unknown project, a fault of the tool."""
    bad = 0

    def tell(name, ok, text=''):
        nonlocal bad
        bad += not ok
        print(f"{'ok ' if ok else 'BAD'} small: {name}" + ('' if ok else ': ' + str(text)[-700:]))
    writes = 'docs/build/summaries/M0-x-05.json'
    wt = os.path.dirname(plat)
    with tempfile.TemporaryDirectory() as t:
        r = object.__new__(run.Run)
        r.g, r.logs, r.pieces, r.sum = t, os.path.join(t, 'logs'), os.path.join(t, 'pieces'), os.path.join(t, 'sum')
        for d in (r.logs, r.pieces):
            os.makedirs(d)
        r.kind, r.name, r.part, r.args, r.wt, r.plat, r.tree, r.machine, r.tools, r.lock = 'cmd', 'planted', None, {}, wt, plat, lib.tree_of(tree), 'made up', 'x', threading.Lock()
        for name, argv, ends in [('nothing', ['true'], False), ('something', ['bash', '-c', f'echo "{{}}" > {writes}; echo wrote'], True)]:
            kinds.COMMANDS['planted'] = {'run': 'x', 'argv': argv, 'writes': writes, 'green': [], 'ok': [0, 1], 'cost': 5}
            why = r.one({'id': 'cmd-planted', 'spec': {'command': 'planted', 'argv': argv}, 'cost': 5})
            sealed = os.path.isfile(os.path.join(r.pieces, 'cmd-planted', 'piece.json'))
            tell(f'a command that writes {name} ' + ('is sealed' if ends else "leaves no piece: the commit's file is not its product"), sealed == ends and (why is None) == ends and not lib.dirty(wt), (why, lib.dirty(wt)))
        del kinds.COMMANDS['planted']
    with tempfile.TemporaryDirectory() as t:
        def ladder(n, d, code=0):
            at = os.path.join(t, n)
            os.makedirs(at, exist_ok=True)
            lib.write_json(os.path.join(at, 'summary.json'), d)
            with open(os.path.join(at, 'log.txt'), 'w') as f:
                f.write('done\n')
            return {'id': 'cmd-' + n, 'spec': {'command': n}, 'exit': code, 'cpuS': 1.0, 'wallS': 1.0}, at
        green = {'covered': True, 'kernelCovered': True, 'stageCovered': True}
        x = fold.fold_cmd([ladder('ladder-coverage', green), ladder('ladder-again', green)], {}, plat)
        tell('two equal covered ladders are green', not x['problems'] and not x['reds'], x)
        x = fold.fold_cmd([ladder('ladder-coverage', {**green, 'covered': False})], {}, plat)
        tell('an uncovered ladder at exit 0 is refused', any('covered false' in p for p in x['problems']), x)
        x = fold.fold_cmd([ladder('ladder-coverage', {**green, 'covered': False}, 1)], {}, plat)
        tell('an uncovered ladder at exit 1 is red', any('covered false' in p for p in x['reds']), x)
        x = fold.fold_cmd([ladder('ladder-coverage', green), ladder('ladder-again', {**green, 'n': 1})], {}, plat)
        tell('two ladders of different bytes are red', any('different bytes' in p for p in x['reds']), x)

    def asked(at, out, *argv):
        return subprocess.run([sys.executable, os.path.join(lib.HERE, 'fold.py'), argv[0], '--tree', tree, '--plat', at, '--out', out, *argv[1:]], capture_output=True, text=True)
    with tempfile.TemporaryDirectory() as t:
        r = asked(plat, t, 'edge', '--write', '--write-red', *[f'{k}={v}' for k, v in ARGS['edge'].items()], run_folder('edge'))
        tell("a run below its bar's size is red and never written", r.returncode == 1 and 'below its number' in r.stdout and 'not written' in r.stdout and not lib.dirty(wt), r.stdout + r.stderr)
        r = asked(plat, t, 'suite', 'projects=tables,nope', run_folder('suite'))
        tell('an unknown vitest project is refused', r.returncode not in (0, 1) or 'no vitest project nope' in r.stdout + r.stderr, (r.returncode, r.stdout + r.stderr))
        with open(os.path.join(t, 'list.json'), 'w') as f:
            f.write('{')
        r = asked(plat, t, 'edge', '--rerun', os.path.join(t, 'list.json'), *[f'{k}={v}' for k, v in ARGS['edge'].items()], run_folder('edge'))
        tell('a fault of the tool exits 2, never 1', r.returncode == 2 and 'the tool itself failed' in r.stdout, (r.returncode, r.stdout + r.stderr))
        moved = os.path.join(t, 'wt')
        lib.git('worktree', 'add', '-q', '--detach', moved, tree)
        try:
            lib.git('mv', 'plat/packages/kernel/src/index.ts', 'plat/packages/kernel/test/index.ts', cwd=moved)
            r = asked(os.path.join(moved, 'plat'), t, 'edge', *[f'{k}={v}' for k, v in ARGS['edge'].items()], run_folder('edge'))
            tell('a source moved into test/ is a changed tree', r.returncode == 2 and 'the worktree is changed' in r.stdout, (r.returncode, r.stdout + r.stderr))
        finally:
            lib.git('worktree', 'remove', '--force', moved)
    return bad


if __name__ == '__main__':
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    commit, at = lib.tree_of(sys.argv[1])['commit'], os.path.abspath(sys.argv[2])
    words = sys.argv[3:] or ['prepare', 'check', 'same', 'limits', 'rerun', 'receipts', 'resume', 'small']
    n = 0
    for w in words:
        n += {'prepare': lambda: prepare(commit), 'check': lambda: check(commit, at), 'same': lambda: same(commit, at), 'limits': lambda: planted_limits(commit), 'rerun': lambda: rerun(commit), 'receipts': lambda: planted_receipts(commit, at), 'resume': lambda: resume(commit), 'small': lambda: small(commit, at)}[w]()
    print('all good' if n == 0 else f'{n} BAD')
    sys.exit(1 if n else 0)
