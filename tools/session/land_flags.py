#!/usr/bin/env python3
"""Print the land_child.py command of a standard round, read from the child's branch (the rules of J366 (b), J829 (3), J825).

usage: land_flags.py <branch> <item id> <tag> [--earlier s14,s15] [--extra-checks PATH …] [--msg FILE] [inspect]

The round's verdict must stand on the branch with its record check-<ID>-<tag>; else the command is printed with a warning.
  owns          the item's entry in plat/docs/build/M0-work.json (paths only)
  checks        checks/<ID>-notes.md, checks/<ID>-<tag>.md, each earlier round's verdict, every other file the notes records own
  records       the item and build-<ID>-notes under the round's build lane; check-<ID>-<tag>; check-<ID>-notes when the round's checker landed it
  pre-records   each earlier round's four records in order; and check-<ID>-notes under its own OLD lane when the round's checker did not land
                it (it claims the notes file this round changed)"""
import json, os, re, subprocess, sys

R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
K = 'plat/docs/build/checks'


def git(*a):
    r = subprocess.run(['git', '-C', R, *a], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else ''


def find(o, i):
    if isinstance(o, dict):
        if o.get('id') == i:
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v, i)
            if r:
                return r


def main():
    a = sys.argv[1:]
    mode = 'inspect' if 'inspect' in a else 'land'
    a = [x for x in a if x != 'inspect']
    opt = {'--earlier': [], '--extra-checks': [], '--msg': []}
    pos, cur = [], None
    for x in a:
        if x in opt:
            cur = x
        elif cur:
            opt[cur].append(x)
        else:
            pos.append(x)
    branch, item, tag = pos
    git('fetch', '-q', '--force', 'origin', f'+refs/heads/{branch}:refs/remotes/origin/{branch}')
    B = f'origin/{branch}'
    rec = lambda n: json.loads(git('show', f'{B}:plat/docs/build/landed/{n}.json') or '{}')
    n = lambda t: re.fullmatch(r's(\d+)', t).group(1)
    build, check = (lambda t: f'build/{item}-fix-s{n(t)}'), (lambda t: f'check/{item}-close-s{n(t)}')
    owns = [o.split(' ')[0] for o in find(json.load(open(f'{R}/plat/docs/build/M0-work.json', encoding='utf-8')), item)['owns']]
    N = f'{K}/{item}-notes.md'
    warn = []
    bn, cn, cv = rec(f'build-{item}-notes'), rec(f'check-{item}-notes'), rec(f'check-{item}-{tag}')
    if rec(item).get('lane') != build(tag):
        warn.append(f'the item\'s record stands under {rec(item).get("lane")}, not {build(tag)}')
    if cv.get('lane') != check(tag):
        warn.append(f'no record check-{item}-{tag} under {check(tag)}: the check has not landed')
    extra = [p for d in (bn, cn, cv) for p in d.get('owns', []) if p not in (N, f'{K}/{item}-{tag}.md')]
    checks = [N, f'{K}/{item}-{tag}.md']
    pre = []
    for t in [x for e in opt['--earlier'] for x in e.split(',') if x]:
        checks.append(f'{K}/{item}-{t}.md')
        pre += [f'{item}={build(t)}', f'build-{item}-notes={build(t)}={N}', f'check-{item}-{t}={check(t)}={K}/{item}-{t}.md']
        if check(t) in cn.get('lanes', []):
            pre.append(f'check-{item}-notes={check(t)}={N}')
    checks += [p for p in dict.fromkeys(extra + opt['--extra-checks']) if p not in checks]
    j = lambda d, dflt: ','.join(d.get('owns') or dflt)
    records = [f'{item}={build(tag)}', f'build-{item}-notes={build(tag)}={j(bn, [N])}', f'check-{item}-{tag}={check(tag)}={j(cv, [f"{K}/{item}-{tag}.md"])}']
    if cn.get('lane') == check(tag):
        records.append(f'check-{item}-notes={check(tag)}={j(cn, [N])}')
    elif cn and not any(p.startswith(f'check-{item}-notes={cn["lane"]}=') for p in pre):
        pre.append(f'check-{item}-notes={cn["lane"]}={j(cn, [N])}')
    c = ['python3 tools/session/land_child.py', mode, f'--branch {branch}', f'--item {item}', '--owns ' + ' '.join(owns), '--checks ' + ' '.join(checks)]
    if mode == 'land' and pre:
        c.append('--pre-records ' + ' '.join(pre))
    c.append('--records ' + ' '.join(records))
    if mode == 'land':
        c += [f'--stage-records {item},check-{item}-{tag}', '--busy-file /home/user/maps-scratch/busy.txt', '--msg ' + (opt['--msg'] or [f'/home/user/maps-scratch/msg-{item[3:].replace("-", "").lower()}{tag}.txt'])[0]]
    mb = git('merge-base', 'HEAD', B).strip()
    moved = git('diff', '--name-only', mb, 'HEAD', '--', *owns).split()
    if moved:
        warn.append('the HEAD changed these owns since the branch point (read them before the overlay): ' + ' '.join(moved[:8]))
    for w in warn:
        print('WARNING', w, file=sys.stderr)
    print(' \\\n  '.join(c))


if __name__ == '__main__':
    main()
