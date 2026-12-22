#!/usr/bin/env python3
"""Land a session batch (workflows/53-session-batch.js; many small edits, several items, one session lane) onto the live tree.

usage: land_batch.py (--worktree DIR | --branch wip/child-…) [--base COMMIT] --lane session/<name>-<n> --records NAME[=WAVE[=OWN,OWN]] …

The batch's files are those that differ between COMMIT and the worktree's files or the branch (default COMMIT: the worktree's HEAD, or
the merge base of the branch and the live HEAD). Records under plat/docs/build/landed/ are never taken over: they are made here, under the
lane, one for every item that owns a changed file (`docs/build/landed/<ID>.json` that names it; WAVE defaults to flow-7, and is flow-7 for an
item of an earlier wave too: the whole verify counts only this wave's records).
Each file the head has not touched since COMMIT is copied; the others are merged three ways and must merge without a conflict.
The batch's new rows of CLEAN-ROOM.md and choices.md are appended to their tables under the next free ids, and every mention of a
renumbered id in the batch's own files follows. One LANDED line goes to docs/lane-events.log. The whole landed:verify runs at the end.
The live tree must be clean before. Nothing is committed or pushed: read `git diff`, then commit."""
import argparse, os, re, subprocess, sys, tempfile

R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LED = {'plat/CLEAN-ROOM.md': 'L', 'plat/docs/build/choices.md': 'C'}
ENV = {**os.environ, 'PATH': '/root/.local/bin:/opt/node24/bin:' + os.environ['PATH']}


def git(cwd, *a):
    r = subprocess.run(['git', '-C', cwd, *a], capture_output=True)
    if r.returncode:
        sys.exit(f'git {" ".join(a)}: {r.stderr.decode()[:400]}')
    return r.stdout


def blob(cwd, rev, path):
    r = subprocess.run(['git', '-C', cwd, 'show', f'{rev}:{path}'], capture_output=True)
    return r.stdout if r.returncode == 0 else None


def pnpm(*a):
    r = subprocess.run(['corepack', 'pnpm', *a], cwd=f'{R}/plat', env=ENV, capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument('--worktree')
    g.add_argument('--branch')
    ap.add_argument('--base')
    ap.add_argument('--lane', required=True)
    ap.add_argument('--records', nargs='+', required=True)
    a = ap.parse_args()
    if git(R, 'status', '--porcelain', '--untracked-files=no').strip():
        sys.exit('the live tree is not clean')
    if a.branch:
        git(R, 'fetch', '-q', '--force', 'origin', f'+refs/heads/{a.branch}:refs/remotes/origin/{a.branch}')
        cwd, rev = R, f'origin/{a.branch}'
        base = git(R, 'rev-parse', a.base or git(R, 'merge-base', 'HEAD', rev).decode().strip()).decode().strip()
        files = git(R, 'diff', '--name-only', '--no-renames', base, rev, '--', 'plat').decode().split('\n')
        new = lambda p: blob(R, rev, p)
    else:
        cwd = a.worktree
        base = git(cwd, 'rev-parse', a.base or 'HEAD').decode().strip()
        files = git(cwd, 'diff', '--name-only', '--no-renames', base, '--', 'plat').decode().split('\n')
        files += git(cwd, 'ls-files', '--others', '--exclude-standard', '--', 'plat').decode().split('\n')
        new = lambda p: open(f'{cwd}/{p}', 'rb').read() if os.path.exists(f'{cwd}/{p}') else None
    old = lambda p: blob(cwd, base, p)
    files = [p for p in dict.fromkeys(files) if p and not p.startswith('plat/docs/build/landed/')]
    print(f'base {base[:8]}, {len(files)} files')
    # the ledgers' new rows and their ids on the live tree
    rows, ids = {}, {}
    for p, x in LED.items():
        if p not in files:
            continue
        was, now = old(p).decode().split('\n'), new(p).decode().split('\n')
        gone = [l for l in was if l.strip() and l not in set(now)]
        add = [l for l in now if l.strip() and l not in set(was)]
        if gone or not all(l.startswith(f'| {x}-') for l in add):
            sys.exit(f'{p}: the batch may only append rows; read it by hand: {[l[:80] for l in gone + add][:4]}')
        n = max(int(m) for m in re.findall(rf'(?m)^\| {x}-(\d+) \|', open(f'{R}/{p}', encoding='utf-8').read()))
        for l in add:
            n += 1
            ids[l.split('|')[1].strip()] = f'{x}-{n:04d}'
        rows[p] = add
    pat = re.compile(r'\b(' + '|'.join(sorted(ids, reverse=True)) + r')\b') if ids else None
    follow = lambda t: pat.sub(lambda m: ids[m.group(1)], t) if pat else t
    print('ids', ', '.join(f'{k} -> {v}' for k, v in ids.items()) or 'none')
    landed = []
    for p in files:
        if p in LED:
            continue
        was, mine = old(p), new(p)
        live = open(f'{R}/{p}', 'rb').read() if os.path.exists(f'{R}/{p}') else None
        if mine is None:
            if live != was:
                sys.exit(f'{p}: deleted by the batch and changed on the head')
            os.remove(f'{R}/{p}')
            how = 'deleted'
        else:
            if was is not None and pat and pat.search(was.decode('utf-8', 'replace')):
                sys.exit(f'{p}: its base already names one of the ids; follow it by hand')
            try:
                mine = follow(mine.decode('utf-8')).encode()
            except UnicodeDecodeError:
                pass
            if live == was:
                out, how = mine, 'copied' if was is not None else 'new'
            elif was is None:
                sys.exit(f'{p}: new in the batch and already on the head')
            else:
                with tempfile.TemporaryDirectory() as d:
                    for n, c in (('live', live), ('base', was), ('batch', mine)):
                        open(f'{d}/{n}', 'wb').write(c)
                    r = subprocess.run(['git', 'merge-file', '-p', f'{d}/live', f'{d}/base', f'{d}/batch'], capture_output=True)
                    if r.returncode:
                        sys.exit(f'{p}: {r.returncode} conflict(s) with the head; merge by hand')
                    out, how = r.stdout, 'MERGED (read it)'
            os.makedirs(os.path.dirname(f'{R}/{p}'), exist_ok=True)
            open(f'{R}/{p}', 'wb').write(out)
        landed.append(p)
        print(' ', how, p)
    for p, add in rows.items():
        L = open(f'{R}/{p}', encoding='utf-8').read().split('\n')
        k = max(i for i, l in enumerate(L) if re.match(rf'\| {LED[p]}-\d+ \|', l))
        put = []
        for l in add:
            o = l.split('|')[1].strip()
            t = follow(l).rstrip()
            if ids[o] != o:
                t = t[:-1].rstrip() + f' Renumbered from {o} (collision) by the session at the landing. |'
            put.append(t)
        L[k + 1:k + 1] = put
        open(f'{R}/{p}', 'w', encoding='utf-8').write('\n'.join(L))
    # the items whose records hold a changed file, against the records asked for
    names = [r.split('=')[0] for r in a.records]
    owners = {}
    for f in sorted(x for x in os.listdir(f'{R}/plat/docs/build/landed') if x.endswith('.json')):
        t = open(f'{R}/plat/docs/build/landed/{f}', encoding='utf-8').read()
        for p in landed:
            if f'"{p}"' in t:
                owners.setdefault(p, []).append(f[:-5])
    for p in landed:
        if p in owners and not set(owners[p]) & set(names):
            print(f'  NOTE {p}: held by {owners[p]}, none of them in --records')
    stamp = subprocess.run(['date', '-u', '+%Y-%m-%d %H:%M'], capture_output=True, text=True).stdout.strip()
    led = [f'{p} ({", ".join(ids[l.split("|")[1].strip()] for l in add)})' for p, add in rows.items()]
    with open(f'{R}/docs/lane-events.log', 'a', encoding='utf-8') as fh:
        fh.write(f'{stamp} {a.lane} LANDED {" ".join(landed + led)}; records {", ".join(names)}\n')
    for rec in a.records:
        name, wave, own = (rec.split('=') + ['', ''])[:3]
        rc, out = pnpm('landed', '--', name, '--lane', a.lane, '--wave', wave or 'flow-7', *[x for o in own.split(',') if o for x in ('--owns', o)])
        if rc:
            sys.exit(f'{name}: landed exit {rc}: {out[-900:]}')
        rc, out = pnpm('landed:verify', '--', wave or 'flow-7', '--item', name)
        print(' ', name, 'landed; verify exit', rc)
        if rc:
            sys.exit(out[-1500:])
    rc, out = pnpm('landed:verify', '--', 'flow-7')
    lines = [l for l in out.strip().splitlines() if 'ELIFECYCLE' not in l and 'landed:verify note' not in l]
    print('verify WHOLE | exit', rc, '|', '\n'.join(l[:300] for l in lines[-1 if rc == 0 else -8:]))
    rs, out = pnpm('scan')   # the content scan of the merged tree (J844): 0 unreviewed hits, or the batch's text is reworded
    lines = [l for l in out.splitlines() if ' hits (' in l or 'unreviewed' in l]
    print('content scan | exit', rs, '|', '\n'.join(l[:200] for l in lines[-12:]))
    print('NEXT: git diff --stat; read the MERGED files; commit')
    sys.exit(rc or rs)


if __name__ == '__main__':
    main()
