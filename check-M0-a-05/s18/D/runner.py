#!/usr/bin/env python3
"""Re-entrant job runner of check/M0-a-05-close-s18's chain.
jobs.tsv lines: name <TAB> kind(seq|par) <TAB> cwd <TAB> shell command ({W} = the budget read before the run; {L} = logs dir).
A job is finished when logs/<name>.rc exists (never re-run). seq jobs run alone; par jobs (one process, one worker each)
run side by side, a batch of as many as tools/test_budget.py prints (read before each batch, nothing of the chain running).
The runner ends when every job has its .rc and jobs.closed exists (jobs may be appended until then)."""
import os, subprocess, sys, time
D = os.path.dirname(os.path.abspath(__file__)); L = os.path.join(D, 'logs')
def budget(arg=None):
    try:
        out = subprocess.run(['python3', '/home/user/maps-architecture/tools/test_budget.py'] + ([arg] if arg else []), capture_output=True, text=True).stdout.strip()
        return max(1, int(out))
    except Exception:
        return 1
def jobs():
    out = []
    for line in open(os.path.join(D, 'jobs.tsv')):
        line = line.rstrip('\n')
        if not line or line.startswith('#'): continue
        name, kind, cwd, cmd = line.split('\t', 3)
        out.append((name, kind, cwd, cmd))
    return out
def done(name): return os.path.exists(os.path.join(L, name + '.rc'))
def start(job, w):
    name, kind, cwd, cmd = job
    cmd = cmd.replace('{W}', str(w)).replace('{L}', L).replace('{N}', name)
    sh = f"( {cmd} ) > {L}/{name}.log 2>&1; echo $? > {L}/{name}.rc"
    with open(os.path.join(D, 'runner.log'), 'a') as f: f.write(f"{time.strftime('%F %T')} start {name} W={w}\n")
    return subprocess.Popen(['bash', '-c', sh], cwd=cwd)
while True:
    todo = [j for j in jobs() if not done(j[0])]
    if not todo:
        if os.path.exists(os.path.join(D, 'jobs.closed')): break
        time.sleep(20); continue
    # free memory guard: under a quarter free, wait
    try:
        m = dict((l.split(':')[0], int(l.split()[1])) for l in open('/proc/meminfo'))
        if m['MemAvailable'] * 4 < m['MemTotal']: time.sleep(30); continue
    except Exception: pass
    if todo[0][1] == 'seq':
        start(todo[0], budget()).wait()
    else:
        kind = todo[0][1]
        n = budget('--mutants') if kind == 'mut' else budget()
        batch = []
        for j in todo:
            if j[1] != kind or len(batch) >= n: break
            batch.append(j)
        ps = [start(j, 1) for j in batch]
        for p in ps: p.wait()
    with open(os.path.join(D, 'runner.log'), 'a') as f: f.write(f"{time.strftime('%F %T')} batch done; {sum(1 for j in jobs() if done(j[0]))}/{len(jobs())}\n")
