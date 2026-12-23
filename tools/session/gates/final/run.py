#!/usr/bin/env python3
"""run.py <name> <commit> <workers> <kind> [part=i/n] [key=value ...]    one container's share of a final run, RESUMABLE.

The kinds and their arguments: kinds.py. The run's plan comes from the arguments; part=i/n takes the i-th of n even shares of it, so
every container gets the SAME arguments but for its part, and the fold gets them without a part. Each finished job is a sealed piece
(lib.py); a restart runs only what has no piece. The pieces go to the branch wip/run-<name> about every ten minutes and at the end,
and a fresh container that finds that branch takes its pieces up again, if tree, kind and arguments are the same; a name that holds
anything else is refused, never overwritten.

Under $FINAL_SCRATCH/run-<name>: wt/ (the worktree), pieces/, logs/, meta.json (what runs, and per launch the calibrate score before
and after), sum (the summary), pid, done ("COMPLETE" or "INCOMPLETE: ..."; an INCOMPLETE run is taken up again by the same command)."""
import json
import os
import shutil
import signal
import subprocess
import sys
import tempfile
import threading
import time

import kinds
import lib

PUSH_EVERY = 600


def now():
    return time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())


def die(msg, sum_path=None):
    print(msg)
    if sum_path:
        with open(sum_path, 'a', encoding='utf-8') as f:
            f.write(msg + '\n')
    sys.exit(1)


class Run:
    def __init__(self, argv):
        if len(argv) < 4:
            raise SystemExit(__doc__)
        self.name, commit, workers, self.kind = argv[:4]
        opts = dict(a.split('=', 1) if '=' in a else die(f'not key=value: {a}') for a in argv[4:])
        self.part = opts.pop('part', None)
        self.args = opts
        self.workers = 1 if self.kind == 'cmd' else int(workers)   # a command may write into the tree, so they run one by one
        self.g = os.path.join(lib.SCRATCH, 'run-' + self.name)
        self.pieces, self.logs = os.path.join(self.g, 'pieces'), os.path.join(self.g, 'logs')
        self.sum, self.meta_path = os.path.join(self.g, 'sum'), os.path.join(self.g, 'meta.json')
        for d in (self.pieces, self.logs):
            os.makedirs(d, exist_ok=True)
        self.lock = threading.Lock()
        pid = os.path.join(self.g, 'pid')
        if os.path.exists(pid):
            old = open(pid).read().strip()
            if old.isdigit() and int(old) != os.getpid() and os.path.exists(f'/proc/{old}') and 'run.py' in open(f'/proc/{old}/cmdline').read():
                die(f'run {self.name} is already running (pid {old})')
        with open(pid, 'w') as f:
            f.write(str(os.getpid()))
        self.tree = lib.tree_of(commit)
        self.what = {'kind': self.kind, 'args': self.args, 'part': self.part, 'tree': self.tree}

    def say(self, line):
        with self.lock, open(self.sum, 'a', encoding='utf-8') as f:
            f.write(line + '\n')

    def resume(self):
        """The run's own state here, else the state its branch holds; anything else under this name is refused."""
        if not os.path.exists(self.meta_path):
            ref = f'refs/heads/wip/run-{self.name}'
            r = subprocess.run(['git', '-C', lib.REPO, 'ls-remote', lib.REMOTE, ref], capture_output=True, text=True)
            if r.returncode != 0:
                die(f'cannot ask {lib.REMOTE} for {ref}: {r.stderr.strip()[-200:]}', self.sum)
            if r.stdout.strip():
                sha = r.stdout.split()[0]
                lib.git('fetch', '-q', lib.REMOTE, f'+{ref}:refs/remotes/final/run-{self.name}')
                m = subprocess.run(['git', '-C', lib.REPO, 'show', f'{sha}:meta.json'], capture_output=True, text=True)
                theirs = json.loads(m.stdout) if m.returncode == 0 else None
                if theirs is None or theirs.get('what') != self.what:
                    die(f'the name {self.name} is taken: {ref} holds {theirs["what"] if theirs else "a run of another tool"}; give this run a name of its own', self.sum)
                tar = subprocess.run(['git', '-C', lib.REPO, 'show', f'{sha}:results.tgz'], capture_output=True, check=True).stdout
                subprocess.run(['tar', 'xz', '-C', self.pieces], input=tar, check=True)
                lib.write_json(self.meta_path, theirs)
                self.say(f'taken up from {ref} at {sha[:8]}: {len(os.listdir(self.pieces))} pieces')
        self.meta = lib.read_json(self.meta_path) if os.path.exists(self.meta_path) else {'what': self.what, 'launches': []}
        if self.meta['what'] != self.what:
            die(f'the name {self.name} holds another run here: {self.meta["what"]}', self.sum)

    def prepare(self):
        self.wt = os.path.join(self.g, 'wt')
        self.plat = os.path.join(self.wt, 'plat')
        lib.git('worktree', 'prune')
        if not os.path.isdir(self.plat):
            lib.git('worktree', 'add', '-q', '--detach', self.wt, self.tree['commit'])
        if lib.git('rev-parse', 'HEAD', cwd=self.wt) != self.tree['commit']:
            die(f'worktree is not at {self.tree["commit"]}', self.sum)
        steps = [['corepack', 'pnpm', 'install', '--frozen-lockfile']]
        if self.kind in ('suite', 'cmd'):
            steps.append(['corepack', 'pnpm', 'build'])   # some tests read the built bundles
        mark = os.path.join(self.g, 'prepared')
        if not os.path.exists(mark):
            with open(os.path.join(self.logs, 'prepare.log'), 'a') as log:
                for s in steps:
                    if subprocess.run(s, cwd=self.plat, env=lib.clean_env({'PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD': '1'}), stdout=log, stderr=log).returncode != 0:
                        die(f'setup FAILED: {" ".join(s)} ({self.logs}/prepare.log)', self.sum)
            open(mark, 'w').close()
        for c in kinds.COMMANDS.values():   # what a killed command took away or wrote
            if c.get('writes'):
                lib.git('checkout', '-q', '--', 'plat/' + c['writes'], cwd=self.wt)
        d = lib.dirty(self.wt)
        if d:
            die(f'the worktree is not the commit: {lib.some(d)}', self.sum)

    def calibrate(self):
        """The container's calibrate score with no job running (D2): the median of five runs of the bench's own calibrate, one of which
        alone moves by a tenth on a shared machine. {score, scores, version, host, at}, or None."""
        with tempfile.TemporaryDirectory() as t:
            r = subprocess.run(['corepack', 'pnpm', 'bench:calibrate', '--', '--runs', '5'], cwd=self.plat, env=lib.clean_env({'PLAT_BENCH_OUT': t}), capture_output=True, text=True)
            try:
                runs = lib.read_json(os.path.join(t, 'calibrate.json'))['runs']
                scores = [x['score'] for x in runs]
                return {'score': round(sorted(scores)[len(scores) // 2], 4), 'scores': [round(x, 2) for x in scores], 'version': runs[0]['version'], 'host': runs[0]['host'], 'at': runs[0]['at']}
            except (OSError, KeyError, ValueError, IndexError):
                self.say(f'calibrate gave no score (exit {r.returncode})')
                return None

    def one(self, job):
        """Runs a job and seals its piece; returns None, or why it left none."""
        i = job['id']
        work = tempfile.mkdtemp(prefix=f'.{i}.', dir=self.g)
        bench = tempfile.mkdtemp(prefix='bench-out-')
        argv, env, ok = kinds.command(self.kind, job, self.plat, work)
        writes = kinds.COMMANDS[job['spec']['command']].get('writes') if self.kind == 'cmd' else None
        if writes and os.path.exists(os.path.join(self.plat, writes)):
            os.remove(os.path.join(self.plat, writes))   # so that the file found afterwards is the command's own, not the commit's
        log = os.path.join(self.logs, i + '.log')
        started, t0 = now(), time.time()
        with open(log, 'wb') as f:
            p = subprocess.Popen(argv, cwd=self.plat, env=lib.clean_env({'PLAT_BENCH_OUT': bench, **env}), stdin=subprocess.DEVNULL, stdout=f, stderr=subprocess.STDOUT, start_new_session=True)
            limit = max(7200, 8 * job['cost'])   # only against a hang: a job whose cost nobody measured must not be killed for it
            late = []

            def stop():
                late.append(1)
                os.killpg(p.pid, signal.SIGKILL)
            timer = threading.Timer(limit, stop)
            timer.start()
            _, status, usage = os.wait4(p.pid, 0)
            timer.cancel()
            p.returncode = code = os.waitstatus_to_exitcode(status)
        wall = time.time() - t0
        why = None
        if writes:
            if os.path.exists(os.path.join(self.plat, writes)):
                shutil.copy(os.path.join(self.plat, writes), os.path.join(work, 'summary.json'))
            lib.git('checkout', '-q', '--', 'plat/' + writes, cwd=self.wt)
        if self.kind == 'fuzz' and os.path.exists(os.path.join(bench, 'fuzz-bar', 'report.json')):
            shutil.copy(os.path.join(bench, 'fuzz-bar', 'report.json'), os.path.join(work, 'report.json'))
        if os.path.exists(log):   # the receipts name every piece's log by its sha256
            shutil.copy(log, os.path.join(work, 'log.txt'))
        if late:
            why = f'stopped after {limit:.0f} s'
        elif code not in ok:
            why = f'exit {code}'
        elif not os.path.exists(os.path.join(work, kinds.product(self.kind))):
            why = f'exit {code}, but no {kinds.product(self.kind)}'
        elif writes and not os.path.exists(os.path.join(work, 'summary.json')):
            why = f'exit {code}, but it wrote no {writes}'
        if why is None:
            d = lib.dirty(self.wt)
            for _ in range(20):   # another job's scratch file may stand in the tree for a moment
                if not d:
                    break
                time.sleep(0.5)
                d = lib.dirty(self.wt)
            lib.seal(work, {'kind': self.kind, 'id': i, 'spec': job['spec'], 'tree': self.tree, 'dirty': d, 'machine': self.machine, 'run': self.name, 'tools': self.tools,
                            'env': env, 'started': started, 'ended': now(), 'wallS': round(wall, 1), 'cpuS': round(usage.ru_utime + usage.ru_stime, 1), 'maxRssMb': usage.ru_maxrss // 1024, 'exit': code})
            os.chmod(work, 0o755)
            os.replace(work, os.path.join(self.pieces, i))
            os.remove(log)
        else:
            shutil.rmtree(work, ignore_errors=True)
        shutil.rmtree(bench, ignore_errors=True)
        return why

    def push(self):
        """All pieces so far as ONE orphan commit on wip/run-<name>, replaced each time."""
        names = sorted(n for n in os.listdir(self.pieces) if os.path.isfile(os.path.join(self.pieces, n, 'piece.json')))
        tgz = os.path.join(self.g, 'results.tgz')
        subprocess.run(['tar', 'czf', tgz, '-C', self.pieces, *(names or ['--files-from', '/dev/null'])], check=True)
        with self.lock:
            shutil.copy(self.sum, self.sum + '.push')
        blobs = [('results.tgz', tgz), ('summary.txt', self.sum + '.push'), ('meta.json', self.meta_path)]
        rows = ''.join(f"100644 blob {lib.git('hash-object', '-w', p)}\t{n}\n" for n, p in sorted(blobs))
        t = subprocess.run(['git', '-C', lib.REPO, 'mktree'], input=rows, capture_output=True, text=True, check=True).stdout.strip()
        c = lib.git('commit-tree', t, '-m', f'final run {self.name}: {len(names)} pieces')
        for wait in (0, 2, 4, 8, 16):
            time.sleep(wait)
            r = subprocess.run(['git', '-C', lib.REPO, 'push', '-q', '--force', lib.REMOTE, f'{c}:refs/heads/wip/run-{self.name}'], capture_output=True, text=True)
            if r.returncode == 0:
                return True
        self.say(f'push FAILED at {now()}: {r.stderr.strip()[-200:]}')
        return False

    def main(self):
        done = os.path.join(self.g, 'done')
        self.resume()
        if os.path.exists(done):
            if open(done).read().startswith('COMPLETE'):
                print(open(self.sum, encoding='utf-8').read())
                return 0
            os.remove(done)
        self.prepare()
        jobs = kinds.part_of(kinds.plan(self.kind, self.args, self.plat), self.part)
        self.machine, self.tools = lib.machine_id(), lib.tools_sha()

        def missing():
            return [j for j in jobs if not os.path.isfile(os.path.join(self.pieces, j['id'], 'piece.json'))]
        for n in os.listdir(self.g):   # what a killed job left
            if n.startswith('.'):
                shutil.rmtree(os.path.join(self.g, n), ignore_errors=True)
        launch = {'at': now(), 'machine': self.machine, 'tools': self.tools, 'workers': self.workers, 'calibrateBefore': self.calibrate(), 'calibrateAfter': None, 'ended': None}
        self.meta['launches'].append(launch)
        lib.write_json(self.meta_path, self.meta)
        todo = missing()
        self.say(f"run {self.name}: {self.kind} {json.dumps(self.args, sort_keys=True)} part {self.part or 'whole'}, tree {self.tree['commit'][:8]} (plat {self.tree['plat'][:8]}), "
                 f"{len(jobs)} jobs, {len(todo)} to run on {self.workers} workers, about {sum(j['cost'] for j in todo) / self.workers / 3600:.2f} h; {launch['at']}, calibrate {lib.score(launch['calibrateBefore'])} ms")
        why = {}
        for attempt in (1, 2):   # a job that left no piece is run once more, after the others
            queue = sorted(missing(), key=lambda j: -j['cost'])
            if not queue:
                break

            def lane():
                while True:
                    with self.lock:
                        if not queue:
                            return
                        j = queue.pop(0)
                    try:
                        w = self.one(j)
                    except Exception as x:   # the driver's own fault is a job without a piece, never a quiet lane
                        w = f'{type(x).__name__}: {x}'
                    if w is not None:
                        why[j['id']] = w
                        self.say(f"job {j['id']} left no piece ({w}; attempt {attempt}; {self.logs}/{j['id']}.log)")
            lanes = [threading.Thread(target=lane) for _ in range(self.workers)]
            for t in lanes:
                t.start()
            last = time.time()
            while any(t.is_alive() for t in lanes):
                time.sleep(1)
                if time.time() - last > PUSH_EVERY:
                    self.push()
                    last = time.time()
        launch['calibrateAfter'], launch['ended'] = self.calibrate(), now()
        lib.write_json(self.meta_path, self.meta)
        left = missing()
        got = [lib.read_json(os.path.join(self.pieces, j['id'], 'piece.json')) for j in jobs if j not in left]
        self.say(f"{len(got)} of {len(jobs)} pieces, {sum(e['cpuS'] for e in got) / 3600:.2f} core h, largest process {max([e['maxRssMb'] for e in got] or [0])} MB, longest {max([e['wallS'] for e in got] or [0]):.0f} s; "
                 f"exits not 0: {lib.some([e['id'] for e in got if e['exit'] != 0]) or 'none'}; calibrate {lib.score(launch['calibrateBefore'])} -> {lib.score(launch['calibrateAfter'])} ms; {launch['ended']}")
        verdict = 'COMPLETE' if not left else f"INCOMPLETE: {len(left)} of {len(jobs)} jobs left no piece: " + lib.some([f"{j['id']} ({why.get(j['id'], 'not run')})" for j in left])
        self.say(verdict)
        if not self.push():
            verdict = 'INCOMPLETE: the results are not on the branch (push failed)'
            self.say(verdict)
        with open(done, 'w') as f:
            f.write(verdict + '\n')
        print(open(self.sum, encoding='utf-8').read())
        return 0 if verdict == 'COMPLETE' else 1


if __name__ == '__main__':
    sys.exit(Run(sys.argv[1:]).main())
