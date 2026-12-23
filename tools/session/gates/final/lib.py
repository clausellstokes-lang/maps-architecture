"""Shared parts of the final runs' tools (docs/validation/m0-record-rehearsal-2026-12-22/runbook.md; J852). Standard library only.

A PIECE is one folder: the files a job left, and piece.json, its ENVELOPE, written last and by a rename, so a folder without one is
no piece. The envelope says what ran (kind, id, spec), on which tree (commit and the hash of its plat/ folder, and what was changed
in it), where and when, how it ended, and the sha256 of every file beside it. A fold reads envelopes, never file names."""
import hashlib
import json
import os
import re
import subprocess
import sys

SCHEMA = 1
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.environ.get('FINAL_REPO', '/home/user/maps-architecture')
SCRATCH = os.environ.get('FINAL_SCRATCH', '/home/user/maps-scratch')
REMOTE = os.environ.get('FINAL_REMOTE', 'origin')
NODE_PATH = '/root/.local/bin:/opt/node24/bin:'


class Refusal(Exception):
    """What a fold must not swallow: every problem named, nothing written, exit 2."""

    def __init__(self, problems):
        super().__init__('; '.join(problems))
        self.problems = list(problems)


def sha_file(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def git(*args, cwd=None, check=True):
    r = subprocess.run(['git', '-C', cwd or REPO, *args], capture_output=True, text=True)
    if check and r.returncode != 0:
        raise RuntimeError(f"git {' '.join(args)}: {r.stderr.strip()[-400:]}")
    return r.stdout.strip()


def tree_of(commit, cwd=None):
    """{'commit': 40 hex, 'plat': the hash of its plat/ folder}: two commits with one plat hash hold one tree."""
    return {'commit': git('rev-parse', '--verify', commit + '^{commit}', cwd=cwd), 'plat': git('rev-parse', '--verify', commit + ':plat', cwd=cwd)}


def dirty(cwd):
    """The files of the worktree's plat/ that are not the commit's (ignored files, dist/ and node_modules among them, aside)."""
    out = git('status', '--porcelain', '--untracked-files=all', '--', ':/plat', cwd=cwd)
    return sorted(line for line in out.split('\n') if line.strip())


def clean_env(extra=None):
    """The caller's environment without any PLAT_ variable: a size left over in a shell must never shrink a run."""
    env = {k: v for k, v in os.environ.items() if not k.startswith('PLAT_')}
    env['PATH'] = NODE_PATH + env.get('PATH', '')
    env['CI'] = '1'
    env.update(extra or {})
    return env


def machine_id():
    r = subprocess.run([sys.executable, os.path.join(REPO, 'tools', 'machine_profile.py'), '--id'], capture_output=True, text=True)
    return r.stdout.strip() if r.returncode == 0 and r.stdout.strip() else 'unknown'


def tools_sha():
    h = hashlib.sha256()
    for n in sorted(os.listdir(HERE)):
        if n.endswith(('.py', '.mts', '.json')) and not n.startswith('test_'):
            h.update(n.encode() + b'\0' + sha_file(os.path.join(HERE, n)).encode() + b'\n')
    return h.hexdigest()[:16]


def write_json(path, value):
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(value, f, indent=1, ensure_ascii=False)
        f.write('\n')
    os.replace(tmp, path)


def read_json(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def seal(folder, envelope):
    """Writes the envelope over the files that stand in the folder: from now on the folder is a piece."""
    files = {n: sha_file(os.path.join(folder, n)) for n in sorted(os.listdir(folder)) if n not in ('piece.json', 'piece.json.tmp')}
    write_json(os.path.join(folder, 'piece.json'), {'schema': SCHEMA, **envelope, 'files': files})


def parse_ints(text):
    """'1-5,9' -> [1, 2, 3, 4, 5, 9]; a number twice is refused."""
    out = []
    for part in str(text).split(','):
        m = re.fullmatch(r'(\d+)(?:-(\d+))?', part.strip())
        if not m:
            raise SystemExit(f'not a list of whole numbers: {text!r}')
        a, b = int(m[1]), int(m[2] or m[1])
        if b < a:
            raise SystemExit(f'an empty range: {part!r}')
        out.extend(range(a, b + 1))
    if len(set(out)) != len(out):
        raise SystemExit(f'a number twice in {text!r}')
    return out


def short_ints(xs):
    """[1, 2, 3, 9] -> '1-3,9'."""
    xs = sorted(xs)
    out = []
    i = 0
    while i < len(xs):
        j = i
        while j + 1 < len(xs) and xs[j + 1] == xs[j] + 1:
            j += 1
        out.append(str(xs[i]) if i == j else f'{xs[i]}-{xs[j]}')
        i = j + 1
    return ','.join(out)


def some(xs, n=12):
    xs = list(xs)
    return ', '.join(str(x) for x in xs[:n]) + (f' … and {len(xs) - n} more' if len(xs) > n else '')


def load_pieces(folders):
    """Every piece under the folders: [(envelope, folder)], and the problems of the envelopes themselves (a file changed after
    it was sealed, a file missing, a folder without an envelope, a schema this tool does not know)."""
    pieces, problems = [], []
    for top in folders:
        if not os.path.isdir(top):
            problems.append(f'no such folder: {top}')
            continue
        root = os.path.join(top, 'pieces') if os.path.isdir(os.path.join(top, 'pieces')) else top
        for n in sorted(os.listdir(root)):
            d = os.path.join(root, n)
            if not os.path.isdir(d):
                continue
            p = os.path.join(d, 'piece.json')
            if not os.path.isfile(p):
                problems.append(f'{d}: files without an envelope (a job that never ended)')
                continue
            try:
                e = read_json(p)
            except ValueError as x:
                problems.append(f'{p}: not JSON ({x})')
                continue
            if not isinstance(e, dict) or e.get('schema') != SCHEMA or not isinstance(e.get('files'), dict) or not isinstance(e.get('spec'), dict):
                problems.append(f'{p}: not an envelope of schema {SCHEMA}')
                continue
            for f, want in e['files'].items():
                q = os.path.join(d, f)
                if not os.path.isfile(q):
                    problems.append(f"piece {e['id']} ({d}): its file {f} is gone")
                elif sha_file(q) != want:
                    problems.append(f"piece {e['id']} ({d}): its file {f} is not the one it was sealed with")
            extra = sorted(set(os.listdir(d)) - set(e['files']) - {'piece.json'})
            if extra:
                problems.append(f"piece {e['id']} ({d}): files its envelope does not name: {some(extra)}")
            pieces.append((e, d))
    return pieces, problems


def score(c):
    """A calibrate record's score (an early run kept the number alone), or None."""
    return c.get('score') if isinstance(c, dict) else c


def guarded(main, argv):
    """main's exit code; a fault of the tool itself is a refusal (exit 2), never the exit 1 of a red result."""
    try:
        return main(argv)
    except Exception:
        import traceback
        traceback.print_exc()
        print('REFUSED: the tool itself failed; nothing is folded.')
        return 2
