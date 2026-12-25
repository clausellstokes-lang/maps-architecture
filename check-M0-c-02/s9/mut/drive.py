#!/usr/bin/env python3
"""drive.py check | run <N>   -- the closing check's mutants of course.ts (check/M0-c-02-close-s9).
check: every replacement applies exactly once to the tree's course.ts (no file is written).
run N: N mirrors side by side (S9/m1 .. mN, copies of the tree's plat/), one mutant each at one worker: the whole of
       test/enceinte/course.test.ts, its JSON report, log and exit code in mut/<id>.{json,log,rc}; a mutant with an .rc is
       not run again. The mirror's course.ts is restored after each mutant. table.txt is rewritten at the end.
"""
import json, os, subprocess, sys, threading, queue, hashlib
S9 = '/home/user/maps-scratch/waves/check-M0-c-02/s9'
MUT = S9 + '/mut'
TREE = '/home/user/maps-architecture/plat'
REL = 'packages/layout/src/enceinte/course.ts'
TEST = 'packages/layout/test/enceinte/course.test.ts'
sys.path.insert(0, MUT)
from mutants import M

SRC = open(f'{TREE}/{REL}', encoding='utf8').read()

def mutate(reps):
    s = SRC
    for old, new in reps:
        n = s.count(old)
        if n != 1:
            raise SystemExit(f'replacement occurs {n} times: {old[:70]!r}')
        s = s.replace(old, new)
    return s

def table():
    rows = []
    for mid, what, pin, reps in M:
        rc = f'{MUT}/{mid}.rc'
        if not os.path.exists(rc):
            rows.append(f'{mid}\tNOT RUN\t{what}\t{pin}\t')
            continue
        code = open(rc).read().strip()
        reds = []
        try:
            r = json.load(open(f'{MUT}/{mid}.json'))
            for t in r['testResults']:
                fa = [a['title'] for a in t['assertionResults'] if a['status'] == 'failed']
                reds += fa
                if t['status'] != 'passed' and not fa:
                    reds.append('(the file itself) ' + str(t.get('message', ''))[:160])
            n = f"{r['numFailedTests']} red of {r['numTotalTests']}"
        except Exception as e:
            n = f'no report ({e})'
        verdict = 'KILLED' if code != '0' and reds else ('SURVIVED' if code == '0' else 'RED WITHOUT A CASE')
        rows.append(f'{mid}\t{verdict}\t{what}\t{pin}\t{n}: ' + ' | '.join(x[:90] for x in reds))
    open(f'{MUT}/table.txt', 'w').write('\n'.join(rows) + '\n')
    return rows

def worker(k, q):
    mir = f'{S9}/m{k}'
    env = dict(os.environ)
    env.pop('PLAT_FUZZ_RUNS', None)
    while True:
        try:
            mid, what, pin, reps = q.get_nowait()
        except queue.Empty:
            return
        if os.path.exists(f'{MUT}/{mid}.rc'):
            continue
        open(f'{mir}/{REL}', 'w', encoding='utf8').write(mutate(reps))
        with open(f'{MUT}/{mid}.log', 'w') as log:
            p = subprocess.run(['corepack', 'pnpm', 'exec', 'vitest', 'run', '--maxWorkers=1', '--reporter=default', '--reporter=json',
                                f'--outputFile.json={MUT}/{mid}.json', TEST], cwd=mir, env=env, stdout=log, stderr=subprocess.STDOUT)
        open(f'{mir}/{REL}', 'w', encoding='utf8').write(SRC)
        open(f'{MUT}/{mid}.rc', 'w').write(str(p.returncode) + '\n')

if __name__ == '__main__':
    if sys.argv[1] == 'check':
        for mid, what, pin, reps in M:
            mutate(reps)
        print(len(M), 'mutants, every replacement applies once; course.ts sha256', hashlib.sha256(SRC.encode()).hexdigest()[:16])
    elif sys.argv[1] == 'run':
        n = int(sys.argv[2])
        q = queue.Queue()
        for m in M:
            q.put(m)
        ts = [threading.Thread(target=worker, args=(k, q)) for k in range(1, n + 1)]
        for t in ts: t.start()
        for t in ts: t.join()
        # every mirror's course.ts is the tree's again
        for k in range(1, n + 1):
            assert open(f'{S9}/m{k}/{REL}', encoding='utf8').read() == SRC, f'mirror m{k} not restored'
        rows = table()
        print('\n'.join(rows))
        sys.exit(0 if all('\tKILLED\t' in r for r in rows) else 1)
    elif sys.argv[1] == 'table':
        print('\n'.join(table()))
