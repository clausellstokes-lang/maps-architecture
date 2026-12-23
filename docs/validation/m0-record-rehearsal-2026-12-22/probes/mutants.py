#!/usr/bin/env python3
"""mutants.py <plat root of a mirror that holds line1.diff> <planted record> <out folder> [names…]: each mutant of LINE 1
is one text replacement in the mirror, run on the named files with the committed score file at null or with the planted
record in its place; prints the tests that are red beyond the same files' reds without it. A mutant under which another
number of tests runs did not load and is reported as such. Every file is restored."""
import json, os, subprocess, sys
ROOT, REC, OUT = os.path.realpath(sys.argv[1]) + '/', os.path.realpath(sys.argv[2]), os.path.realpath(sys.argv[3])
os.makedirs(OUT, exist_ok=True)
SCORE = ROOT + 'bench/src/host/reference-score.json'
T, P = 'bench/test/', 'bench/test/timing-phase/'
FOUR = [T + 'host', T + 'timing', T + 'calibrate', T + 'timing-phase']
MUTANTS = [
    ('copy', 'scoreCopy copies the committed file again', 'written', P + 'fixtures.ts',
     "  writeFileSync(p, NULL_SCORE_TEXT);",
     "  writeFileSync(p, readFileSync(new URL('../../src/host/reference-score.json', import.meta.url), 'utf8'));", FOUR),
    ('path', 'scratch() of host.test.ts reads REFERENCE_SCORE_PATH again', 'null', T + 'host/host.test.ts',
     "    writeFileSync(path, NULL_SCORE_TEXT);\n", "    writeFileSync(path, readFileSync(REFERENCE_SCORE_PATH, 'utf8'));\n", FOUR),
    ('host', 'the judge of a record accepts one without a host', 'null', 'bench/src/timing-phase/scoreFile.ts',
     "  if (!named((r['host'] as { cpu?: unknown } | null | undefined)?.cpu)) p.push('host: no host record');\n", '', FOUR),
    ('reason', "the detector drops 'no reference score' at null", 'null', 'bench/src/timing/contention.ts',
     "  if (opts.referenceScore === null) reasons.push(NO_REFERENCE_SCORE);\n", "  if (opts.referenceScore === null) void NO_REFERENCE_SCORE;\n", FOUR),
    ('deaf', 'the detector takes a written file for null', 'null', 'bench/src/timing/contention.ts',
     "    referenceScore = ref.score;\n", "    referenceScore = null;\n", FOUR),
    ('constant', 'the helper says `contended` for every written stamp', 'null', P + 'scoreStates.ts',
     "(reasons.length === 0 ? 'authoritative' : 'contended')", "(reasons.length < 0 ? 'authoritative' : 'contended')", FOUR),
    ('inverse', 'the harness divides the reference score by the machine\'s', 'null', 'bench/src/timing/harness.ts',
     "(s1 + s2) / 2 / referenceScore", "referenceScore / ((s1 + s2) / 2)", FOUR),
]


def run(name, state, files):
    keep = open(SCORE, 'rb').read()
    env = dict(os.environ, PLAT_BENCH_OUT=f'{OUT}/bench')
    os.makedirs(env['PLAT_BENCH_OUT'], exist_ok=True)
    try:
        if state == 'written':
            open(SCORE, 'wb').write(open(REC, 'rb').read())
        with open(f'{OUT}/{name}.log', 'w') as log:
            subprocess.run(['corepack', 'pnpm', 'exec', 'vitest', 'run', '--project', 'bench', '--maxWorkers=2', *files, '--reporter=json', '--reporter=default',
                            f'--outputFile.json={OUT}/{name}.json'], cwd=ROOT, env=env, stdout=log, stderr=subprocess.STDOUT, check=False)
    finally:
        open(SCORE, 'wb').write(keep)
    r = json.load(open(f'{OUT}/{name}.json'))
    red = {f['name'].split('/bench/test/')[1] + ' > ' + a['title'] for f in r['testResults'] for a in f['assertionResults'] if a['status'] == 'failed'}
    return red, sum(len(f['assertionResults']) for f in r['testResults'])


base = {}
for key, what, state, file, old, new, files in MUTANTS:
    if len(sys.argv) > 4 and key not in sys.argv[4:]:
        continue
    if state not in base:
        base[state] = run(f'base-{state}', state, files)
    text = open(ROOT + file, encoding='utf-8').read()
    assert text.count(old) == 1, (key, file, text.count(old))
    try:
        open(ROOT + file, 'w', encoding='utf-8').write(text.replace(old, new))
        red, n = run(key, state, files)
    finally:
        open(ROOT + file, 'w', encoding='utf-8').write(text)
    more = sorted(red - base[state][0])
    print(f'{what} ({file}; the committed file {state}): ' + (f'{len(more)} more red' if n == base[state][1] else f'DID NOT LOAD ({n} tests of {base[state][1]})'), flush=True)
    for x in more:
        print('   ', x, flush=True)
