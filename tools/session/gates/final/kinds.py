"""What each kind of a final run consists of. plan(kind, args, plat) is the ONE source of a run's pieces: the driver runs what it
lists, the fold demands exactly what it lists. A job: {id, spec, cost (estimated core seconds, only for the split over containers)}.
args are strings, as given on the command line (key=value); an unknown key is refused."""
import json
import os
import re
import subprocess

import lib

COSTS = lib.read_json(os.path.join(lib.HERE, 'costs.json'))

# The kernel files that hold a nightly bar the fuzz runner does not draw (R4c; J852, D8), under packages/kernel/test/.
PROPS = ['num/bfuzz.test.ts', 'num/exact.test.ts', 'num/equivalence.test.ts', 'insert/step1-2/bfuzz.test.ts', 'insert/step1-2/decimate.test.ts',
         'insert/step3-5/bfuzz.test.ts', 'insert/step3-5/fidelity.test.ts', 'faces/bfuzz.test.ts', 'geom/bfuzz.test.ts', 'arr/bands/bfuzz.test.ts']
# The agreement tests with the outside oracles (R4d; D9), under packages/testkit/test/kernel/, and the operations each prints.
AGREE = {'arr-booleans-buffers/agreement-booleans.test.ts': ['union', 'intersection', 'difference', 'xor'],
         'arr-booleans-buffers/agreement-buffer.test.ts': ['buffer'],
         'arr-booleans-buffers/agreement-faces.test.ts': ['offsetFace', 'insetRing'],
         'arr-bands/agreement-corridor.test.ts': ['corridorUnion'],
         'arr-bands/agreement-tilerings.test.ts': ['tileRings']}

S3 = 'packages/layout/test/enceinte/s3seeds.test.ts'
S5 = 'packages/layout/test/enceinte/s5seeds.test.ts'
CELLS = {S3: ['F-WALL — relief-60 default', 'F-WALL — relief-60 coarse', 'F-WALL — relief-3000 default', 'F-WALL — relief-3000 coarse',
              'E_DEGENERATE — relief-3000 default', 'E_DEGENERATE — relief-3000 coarse'],
         S5: ['the S5 sources that commit', 'later rungs']}

TSX = ['corepack', 'pnpm', 'exec', 'tsx', '--conditions=plat-source']
VITEST = ['corepack', 'pnpm', 'exec', 'vitest', 'run', '--maxWorkers=1', '--reporter=default', '--reporter=json']
CLI = TSX + ['bench/src/tier-jobs/cli.ts']


def BENCH(*a):
    return ['corepack', 'pnpm', 'bench', '--', *a]


# The runs that are one command each. writes: the summary the command writes into the tree; the driver keeps it as a file of the
# piece and puts the tree back. green: the fields of that summary that must be true. ok: the exits that are the command's own answer (any other is a job that did not end).
COMMANDS = {
    'fuzz-bar-whole': {'run': 'R4b', 'argv': BENCH('fuzz-bar', '--runs', '10000', '--constructive-seeds', '100'), 'writes': 'docs/build/summaries/M0-k-04.json', 'green': ['pass'], 'ok': [0, 1], 'cost': 4200},
    'bentcut': {'run': 'R5', 'argv': BENCH('bentcut', '--workers', '3', '--summary'), 'writes': 'docs/build/summaries/M0-b-04.json', 'green': ['pass'], 'ok': [0, 1], 'cost': 1500},
    'skeleton': {'run': 'R6', 'argv': BENCH('skeleton', '--use', 'both'), 'writes': 'docs/build/summaries/M0-a-12.json', 'green': ['bar.pass', 'roof.pass', 'spine.pass'], 'ok': [0, 1], 'cost': 120},
    'ladder-coverage': {'run': 'R7', 'argv': BENCH('ladder-coverage'), 'writes': 'docs/build/summaries/M0-x-05.json', 'green': ['covered', 'kernelCovered', 'stageCovered'], 'ok': [0, 1], 'cost': 900},
    'ladder-again': {'run': 'R7', 'argv': BENCH('ladder-coverage'), 'writes': 'docs/build/summaries/M0-x-05.json', 'green': ['covered', 'kernelCovered', 'stageCovered'], 'ok': [0, 1], 'cost': 900},   # the fold holds the two files byte for byte
    # the manifest's own units, for the receipts of the two long tiers (D2): the whole runs above do more than the tier's jobs
    'constructive-set': {'run': 'R13', 'argv': BENCH('fuzz-bar', '--runs', '1', '--constructive-seeds', '100', '--no-summary'), 'ok': [0, 1], 'cost': 2700},
    'bentcut-nightly': {'run': 'R13', 'argv': BENCH('bentcut', '--only', 'residue,signature,t34'), 'ok': [0, 1], 'cost': 1500},
    'bentcut-fcut': {'run': 'R13', 'argv': BENCH('bentcut', '--only', 'fcut', '--fcut', '100000'), 'ok': [0, 1], 'cost': 1500},
    'ladder-units': {'run': 'R13', 'argv': ['bash', '-c', ' '.join(CLI) + ' harness ladder-coverage; a=$?; ' + ' '.join(CLI) + ' same-summary M0-x-05 && exit $a'], 'ok': [0, 1], 'cost': 900},
    'scan': {'run': 'R8', 'argv': ['corepack', 'pnpm', 'scan'], 'ok': [0, 1], 'cost': 10},
    'lint': {'run': 'R18', 'argv': ['corepack', 'pnpm', 'lint'], 'ok': [0, 1], 'cost': 100},
    'build': {'run': 'R18', 'argv': ['corepack', 'pnpm', 'build'], 'ok': [0, 1], 'cost': 60},
    'landed-verify': {'run': 'R18', 'argv': ['corepack', 'pnpm', 'landed:verify', '--', 'flow-7'], 'ok': [0, 1], 'cost': 30},
    'vendor-verify': {'run': 'R18', 'argv': ['corepack', 'pnpm', 'vendor:verify'], 'ok': [0, 1], 'cost': 5},
    'notices-check': {'run': 'R18', 'argv': ['corepack', 'pnpm', 'notices:check'], 'ok': [0, 1], 'cost': 5},
    'crosshost': {'run': 'R19', 'argv': CLI + ['harness', 'crosshost', 'run', 'kernel'], 'ok': [0, 1, 3], 'cost': 300},
    'worklimits': {'run': 'R14', 'argv': BENCH('worklimits'), 'ok': [0, 1], 'cost': 5},
    'world-sites-gate': {'run': 'R20', 'argv': ['corepack', 'pnpm', 'exec', 'vitest', 'run', '--project', 'kernel', '--maxWorkers=1', 'packages/kernel/test/gate'], 'ok': [0, 1], 'cost': 30},
}
BEFORE_FREEZE = ['fuzz-bar-whole', 'constructive-set', 'bentcut', 'bentcut-nightly', 'bentcut-fcut', 'skeleton', 'ladder-coverage', 'ladder-again', 'ladder-units', 'scan', 'lint', 'build', 'landed-verify', 'vendor-verify', 'notices-check', 'crosshost']

KEYS = {'fusion': {'seeds', 'step', 'size'}, 'site': {'seeds', 'step', 'size'}, 'edge': {'fixtures', 'seeds', 'step'},
        'fuzz': {'prims', 'runs', 'slice'}, 'props': {'files', 'runs', 'seeds'}, 'agree': {'files', 'runs', 'seeds'},
        'determinism': {'seeds', 'pairs', 'checks', 'size', 'legs'}, 'suite': {'projects'}, 'cmd': {'jobs'}}


# the size a run's bar asks for: below it a result is red, is written nowhere, and is no receipt
BAR = {'fusion': lambda w: w == {'seeds': list(range(1, 1001)), 'size': 'city'}, 'site': lambda w: w == {'seeds': list(range(1, 201)), 'size': 'city'},
       'edge': lambda w: w == {'seeds': 1000, 'complete': True}, 'determinism': lambda w: w['seeds'] == list(range(1, 101)) and w['size'] == 'city' and w['pairs'] >= 20 and w['checks'] >= 2,
       'fuzz': lambda w: w.get('prims', 'all') == 'all' and int(w.get('runs', 1_000_000)) >= 1_000_000}


def chunks(xs, n):
    return [xs[i:i + n] for i in range(0, len(xs), n)]


def primitives(plat):
    """The fuzz runner's own list, read from the tree's source in its order (never retyped)."""
    src = open(os.path.join(plat, 'packages/testkit/src/invariants/primitives.ts'), encoding='utf-8').read()
    names = re.findall(r"^  name: '([A-Za-z0-9]+)',$", src, re.M)
    if not names or len(set(names)) != len(names):
        raise SystemExit('the fuzz primitives could not be read from primitives.ts')
    return names


def suite_files(plat):
    """Every (project, file) the tree's vitest runs, by vitest's own collection."""
    r = subprocess.run(['corepack', 'pnpm', 'exec', 'vitest', 'list', '--filesOnly', '--json'], cwd=plat, env=lib.clean_env(), capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit('vitest list failed: ' + (r.stderr or r.stdout)[-400:])
    root = os.path.realpath(plat) + '/'
    rows = json.loads(r.stdout[r.stdout.index('['):])
    return sorted((x['projectName'], os.path.realpath(x['file'])[len(root):]) for x in rows)


def disk_tests(plat):
    out = []
    for top in ('packages', 'bench', 'tools', 'scripts'):
        for dp, dn, fn in os.walk(os.path.join(plat, top)):
            dn[:] = [d for d in dn if d not in ('node_modules', 'dist')]
            for f in fn:
                if f.endswith(('.test.ts', '.test.mjs', '.test.mts', '.test.js', '.spec.ts')):
                    p = os.path.relpath(os.path.join(dp, f), plat)
                    if not p.startswith('tools/lint/fixtures/'):
                        out.append(p)
    return sorted(out)


def plan(kind, args, plat):
    if kind not in KEYS:
        raise SystemExit(f"no kind {kind!r}: {', '.join(KEYS)}")
    bad = set(args) - KEYS[kind]
    if bad:
        raise SystemExit(f"{kind}: unknown argument {', '.join(sorted(bad))} (it takes {', '.join(sorted(KEYS[kind]))})")
    jobs = []
    size = args.get('size', 'city')
    if size not in ('city', 'test'):
        raise SystemExit('size must be city or test')

    def add(i, spec, cost):
        jobs.append({'id': i, 'spec': spec, 'cost': cost})
    if kind in ('fusion', 'site'):
        seeds = lib.parse_ints(args.get('seeds', '1-1000' if kind == 'fusion' else '1-200'))
        for c in chunks(seeds, int(args.get('step', 1))):
            add(f'{kind}-{c[0]:05d}-{len(c):03d}', {'seeds': c, 'size': size}, len(c) * COSTS[kind][size])
    elif kind == 'edge':
        fixtures = lib.parse_ints(args.get('fixtures', '0-71'))
        n, step = int(args.get('seeds', 1000)), int(args.get('step', 100))
        for f in fixtures:
            ms = COSTS['edgeMs'][f] if f < len(COSTS['edgeMs']) else 600
            for s in range(0, n, step):
                k = min(step, n - s)
                add(f'edge-{f:03d}-{s:05d}', {'index': f, 'from': s, 'n': k}, k * ms / 1000 + 3)
    elif kind == 'fuzz':
        known = primitives(plat)
        want = known if args.get('prims', 'all') == 'all' else args['prims'].split(',')
        for p in want:
            if p not in known:
                raise SystemExit(f'no fuzz primitive {p!r} in the tree')
        runs = int(args.get('runs', 1_000_000))
        for p in want:
            ms = COSTS['fuzzMs'].get(p, 10)
            # a slice of about twenty minutes, a multiple of the runner's chunk of 1 000 draws
            n = int(args['slice']) if 'slice' in args else max(1000, min(250_000, int(1200 / ms) * 1000))
            if n % 1000 or runs % 1000:
                raise SystemExit('fuzz: runs and slice are multiples of 1000 (the runner draws by thousands)')
            for a in range(0, runs, n):
                k = min(n, runs - a)
                add(f'fuzz-{p}-{a:07d}', {'primitive': p, 'first': a, 'runs': k}, k * ms / 1000 + 3)
    elif kind in ('props', 'agree'):
        every = PROPS if kind == 'props' else list(AGREE)
        files = every if args.get('files', 'all') == 'all' else args['files'].split(',')
        runs = int(args.get('runs', 100_000 if kind == 'props' else 20_000))
        seeds = lib.parse_ints(args['seeds']) if 'seeds' in args else None
        if seeds is None:
            raise SystemExit(f'{kind}: seeds=<list> is asked for (fresh ones: ten for props, twenty-three for agree)')
        for f in files:
            if f not in every:
                raise SystemExit(f"{kind}: {f!r} is not one of {', '.join(every)}")
            for s in seeds:
                add(f"{kind}-{f.replace('/', '_').replace('.test.ts', '')}-{s}", {'file': f, 'seed': s, 'runs': runs}, runs * COSTS[kind + 'Ms'].get(f, 5) / 1000 + 5)
    elif kind == 'determinism':
        seeds = lib.parse_ints(args.get('seeds', '1-100'))
        pairs, checks = int(args.get('pairs', 20)), int(args.get('checks', 2))
        for i, s in enumerate(seeds):
            c = COSTS['determinism'][size]
            add(f'determinism-{s:05d}', {'seed': s, 'pair': i < pairs, 'check': i < checks, 'legs': args.get('legs', 'node-x64-rosetta').split(','), 'size': size},
                c['legs'] + (c['pair'] if i < pairs else 0) + (c['check'] if i < checks else 0))
    elif kind == 'suite':
        listed = suite_files(plat)
        if 'projects' in args:
            unknown = set(args['projects'].split(',')) - {x[0] for x in listed}
            if unknown:
                raise SystemExit(f"no vitest project {', '.join(sorted(unknown))}")
            listed = [x for x in listed if x[0] in args['projects'].split(',')]
        by = {}
        for project, f in listed:
            if f in CELLS:
                for i, t in enumerate(CELLS[f]):
                    add(f"suite-{project}-{os.path.basename(f).split('.')[0]}-cell{i}", {'project': project, 'files': [f], 'cell': t}, COSTS['suiteCell'].get(t, 1200))
            else:
                by.setdefault(project, []).append((f, COSTS['suite'].get(f'{project} {f}', 4)))
        for project, files in sorted(by.items()):
            group, total, i = [], 0, 0
            for f, c in files + [(None, 0)]:
                # a chunk is at most twelve files and about five minutes; a file longer than that stands alone
                if group and (f is None or len(group) == 12 or total + c > 300):
                    add(f'suite-{project}-{i:03d}', {'project': project, 'files': group, 'cell': None}, total + 3)
                    group, total, i = [], 0, i + 1
                if f is not None:
                    group.append(f)
                    total += c
    elif kind == 'cmd':
        names = args.get('jobs', 'before-freeze')
        for n in BEFORE_FREEZE if names == 'before-freeze' else names.split(','):
            if n not in COMMANDS:
                raise SystemExit(f"no command {n!r}: {', '.join(COMMANDS)}")
            add(f'cmd-{n}', {'command': n, 'argv': COMMANDS[n]['argv']}, COMMANDS[n]['cost'])
    ids = [j['id'] for j in jobs]
    if len(set(ids)) != len(ids):
        raise SystemExit(f'{kind}: the plan names a piece twice')
    if not jobs:
        raise SystemExit(f'{kind}: an empty plan')
    return jobs


def part_of(jobs, part):
    """Part i of n ('2/7'): the longest job first, each to the part with the least work so far; the same split everywhere."""
    if part is None:
        return jobs
    m = re.fullmatch(r'(\d+)/(\d+)', part)
    if not m or not 1 <= int(m[1]) <= int(m[2]):
        raise SystemExit(f'part must be i/n with 1 <= i <= n, got {part!r}')
    i, n = int(m[1]), int(m[2])
    load = [0.0] * n
    mine = set()
    for j in sorted(jobs, key=lambda j: (-j['cost'], j['id'])):
        k = min(range(n), key=lambda x: (load[x], x))
        load[k] += j['cost']
        if k == i - 1:
            mine.add(j['id'])
    out = [j for j in jobs if j['id'] in mine]
    if not out:
        raise SystemExit(f'part {part}: no job falls to it ({len(jobs)} jobs)')
    return out


def command(kind, job, plat, out):
    """(argv, the PLAT_ variables, the exits that are an answer) of one job; its files go to the folder `out`."""
    s = job['spec']
    if kind in ('fusion', 'site', 'edge', 'determinism'):
        return TSX + [os.path.join(lib.HERE, 'piece.mts'), kind, plat, os.path.join(out, 'data.json'), json.dumps(s)], {}, [0, 1]
    if kind == 'fuzz':
        return BENCH('fuzz-bar', '--primitive', s['primitive'], '--first', str(s['first']), '--runs', str(s['runs']), '--no-summary', '--no-ladders', '--no-s11'), {}, [0, 1]
    if kind in ('props', 'agree'):
        base = 'packages/kernel/test/' if kind == 'props' else 'packages/testkit/test/kernel/'
        env = {'PLAT_FUZZ_RUNS': str(s['runs']), 'PLAT_FUZZ_SEED': str(s['seed'])}
        return VITEST + ['--silent=false', '--outputFile=' + os.path.join(out, 'report.json'), '--project', 'kernel' if kind == 'props' else 'testkit', base + s['file']], env, [0, 1]
    if kind == 'suite':
        return VITEST + ['--outputFile=' + os.path.join(out, 'report.json'), '--project', s['project'], *s['files'], *(['-t', s['cell']] if s['cell'] else [])], {}, [0, 1]
    c = COMMANDS[s['command']]
    return c['argv'], {}, c['ok']


def product(kind):
    """The file a finished job must have left (a job that ends without it did not run)."""
    return {'fuzz': 'report.json', 'props': 'report.json', 'agree': 'report.json', 'suite': 'report.json', 'cmd': 'log.txt'}.get(kind, 'data.json')
