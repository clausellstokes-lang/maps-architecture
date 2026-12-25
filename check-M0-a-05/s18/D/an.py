#!/usr/bin/env python3
"""Analysis of check/M0-a-05-close-s18's chain: python3 an.py <part>|all  (reads D/logs, D/mut, D/census, D/walk, D/work, D/related)."""
import collections, glob, hashlib, json, os, re, sys
W = '/home/user/maps-scratch/waves/check-M0-a-05/s18'; D = W + '/D'; L = D + '/logs'
SEEDS = "5101 -5203 5309 -5407 5501 -5623 5701 -5801 5903 -6007 6101 -6203 6301 -6421 6521 -6607 6703 -6803 6907 -7001 7103 -7207 7307 -7411 7507 -7603 7703 -7817 7901 -8009 8101 20261013".split()
def rc(name):
    try: return open(f'{L}/{name}.rc').read().strip()
    except FileNotFoundError: return 'PENDING'
def js(path):
    try: return json.load(open(path))
    except Exception as e: return None
def reds(d):
    out = []
    for f in d['testResults']:
        if f.get('status') == 'failed' and not any(t['status'] == 'failed' for t in f['assertionResults']): out.append((f['name'].split('/plat/')[-1], 'FILE', (f.get('message') or '')[:200].replace('\n', ' ')))
        for t in f['assertionResults']:
            if t['status'] == 'failed': out.append((f['name'].split('/plat/')[-1], t['fullName'], ' '.join(t.get('failureMessages') or [])[:300].replace('\n', ' ')))
    return out
def summary(name, path=None):
    d = js(path or f'{L}/{name}.json')
    print(f'== {name}: rc {rc(name)}', end=' ')
    if d is None: print('(no json)'); return None
    print(f"files {len(d['testResults'])}, tests {d['numPassedTests']}/{d['numTotalTests']} passed, failed {d['numFailedTests']}, pending {d['numPendingTests']}, failed suites {d['numFailedTestSuites']}")
    for r in reds(d): print('   RED', ' :: '.join(r)[:500])
    return d
def near():
    for n in ('near.kernel', 'near.tiny', 'near2.kernel', 'near2.tiny', 'scan', 'undo', 'pbase.kernel', 'pbase.tiny'): summary(n)
    for n in ('near2.kernel', 'near2.tiny', 'near.kernel'):
        try:
            for l in open(f'{L}/{n}.log'):
                if 'seed is' in l or l.startswith('B-FUZZ') or l.startswith('fidelity property'): print('   ', n, l.strip()[:260])
        except FileNotFoundError: pass
def mut():
    ctl = set()
    try: ctl = set(l for l in open(f'{D}/mut/CONTROL.failed.txt').read().split('\n') if l and not l.startswith('##'))
    except FileNotFoundError: pass
    def cases(n, s):
        try: return open(f'{D}/mut/{n}.census.{s}.cases').read().split('\n')
        except FileNotFoundError: return None
    for f in sorted(glob.glob(f'{D}/mut/*.failed.txt')):
        n = os.path.basename(f)[:-11]
        ls = open(f).read().split('\n')
        head = [l for l in ls if l.startswith('##')]
        red = [l for l in ls if l and not l.startswith('##') and l not in ctl]
        cen = ''
        for s in ('5501', '-6203'):
            a, b = cases('CONTROL', s), cases(n, s)
            if b is not None and n != 'CONTROL':
                cen += f' census {s}: ' + ('no control' if a is None else f'{sum(1 for x, y in zip(a, b) if x != y) + abs(len(a) - len(b))} lines differ of {len(a)}')
        print(f"{n}: {'KILLED' if red else 'SURVIVES the tests'} ({len(red)} red beyond the control) | {' | '.join(head)}{cen}")
        for l in red[:6]: print('      ', l[:330])
    try: print('mirror rc / slot lines:', collections.Counter(open(f).read().strip().split('\n')[-1] for f in glob.glob(f'{L}/mut.*.log')))
    except Exception as e: print(e)
def load_cases(path):
    out = collections.OrderedDict()
    try: f = open(path)
    except FileNotFoundError: return None
    for l in f:
        p = l.rstrip('\n').split('\t')
        if len(p) < 7: continue
        out[(p[1], int(p[2]), int(p[3]))] = (p[4], p[5], p[6], p[7] if len(p) > 7 else '')
    return out
def census():
    tot = {}
    unexplained = []; moved = []
    for pr in ('kernel', 'kernel-tiny'):
        cells = {'base': collections.defaultdict(dict), 'tree': collections.defaultdict(dict)}
        kinds = collections.Counter(); trans = collections.Counter(); missing = []
        for s in SEEDS:
            b = load_cases(f'{D}/census/base.{pr}.{s}.cases'); t = load_cases(f'{D}/census/tree.{pr}.{s}.cases')
            if b is None or t is None: missing.append(s); continue
            for side in ('base', 'tree'):
                try:
                    for l in open(f'{D}/census/{side}.{pr}.{s}.counts'):
                        c = json.loads(l); cells[side][s][c['property']] = c
                except FileNotFoundError: pass
            if list(b.keys()) != list(t.keys()): unexplained.append((pr, s, 'KEYS DIFFER', len(b), len(t)))
            rescued = set()
            for k in b:
                if k in t and b[k][:3] != t[k][:3] and b[k][1] != '-' and t[k][0] == 'ok': rescued.add(k[:2])
            for k in b:
                if k not in t or b[k][:3] == t[k][:3]: continue
                bb, tt = b[k], t[k]
                if bb[1] != '-' and tt[0] == 'ok': kind = 'refused->committed'
                elif bb[1] != '-' and tt[0] == 'E_LEVEL': kind = 'refused->E_LEVEL'
                elif k[:2] in rescued: kind = 'later chain of a rescued sequence'
                else: kind = 'UNEXPLAINED'
                kinds[kind] += 1; trans[(kind, bb[0] + ('*' if bb[1] != '-' else ''), tt[0] + ('*' if tt[1] != '-' else ''))] += 1
                if kind == 'UNEXPLAINED': unexplained.append((pr, s, k, bb[:3], tt[:3], tt[3][:160]))
                moved.append((pr, s, k, kind, bb[0], bb[1], tt[0], tt[1]))
        print(f'== census {pr}: seeds compared {len(SEEDS) - len(missing)} (missing {missing})')
        print('   changed lines by kind:', dict(kinds))
        for k, v in sorted(trans.items()): print('     ', k, v)
        fams = ['random', 'constructive', 'mandatory', 'fidelity']
        key = lambda f: [p for p in cells['tree'].get(SEEDS[0], {}) if f in p.lower()]
        for side in ('base', 'tree'):
            sums = collections.Counter(); s31 = collections.Counter(); cert = collections.Counter(); uncl = 0; cls = collections.Counter(); mx = collections.Counter()
            for s in SEEDS:
                for prop, c in cells[side].get(s, {}).items():
                    sums[prop] += c['counted']; mx[prop] = max(mx[prop], c['counted'] if s != '20261013' else 0)
                    if s != '20261013': s31[prop] += c['counted']
                    cert[prop + ':certified'] += c.get('certified', 0); cert[prop + ':open'] += c.get('open', 0); uncl += len(c.get('unclassed', []))
                    for a, n in c.get('classes', {}).items(): cls[a] += n
            print(f'   {side}: counted by property (32 seeds) {dict(sums)} = {sum(sums.values())}; 31 seeds {dict(s31)}; max cell {dict(mx)}; classes {dict(cls)}; unclassed {uncl}; {dict(cert)}')
        rises = []
        for s in SEEDS:
            for prop in cells['tree'].get(s, {}):
                bt = cells['base'].get(s, {}).get(prop); tt = cells['tree'][s][prop]
                if bt is None: continue
                for f in ('counted', 'invariant', 'optional'):
                    if tt[f] > bt[f]: rises.append((s, prop, f, bt[f], tt[f]))
        print('   CELLS THAT RISE (counted / E_INVARIANT / optional, seed x property):', rises if rises else 'none')
        if pr == 'kernel':
            rows = collections.defaultdict(list)
            for s in SEEDS:
                for prop, c in cells['tree'].get(s, {}).items(): rows[prop].append(f"{c['invariant']}" + (f"+{c['optional']}" if c['optional'] else ''))
            for prop, r in rows.items(): print('   tree row', prop, ' '.join(r))
        tot[pr] = kinds
    print('UNEXPLAINED:', len(unexplained))
    for u in unexplained[:40]: print('   ', u)
    json.dump(moved, open(f'{D}/census/moved.json', 'w'))
    # against the builder's evidence files
    E = '/home/user/maps-architecture/plat/docs/build/checks/M0-a-05-s18-evidence'
    mine = collections.Counter((m[1], m[2][0], m[2][1], m[3]) for m in moved if m[0] == 'kernel' and m[3] in ('refused->committed', 'refused->E_LEVEL'))
    theirs = collections.Counter()
    for l in open(E + '/moved-cases.tsv').read().split('\n')[1:]:
        p = l.split('\t')
        if len(p) > 6: theirs[(p[0], next(f for f in ('random', 'constructive', 'mandatory', 'fidelity') if f in p[1]), int(p[2]), 'refused->committed' if p[6] == 'committed' else 'refused->E_LEVEL')] += 1
    norm = lambda c: collections.Counter({(s, next(f for f in ('random', 'constructive', 'mandatory', 'fidelity', 'n7') if f in pr.lower() or f == 'n7'), cs, k): n for (s, pr, cs, k), n in c.items()})
    m2 = norm(mine)
    print(f'moved-cases.tsv: {sum(theirs.values())} rows; mine {sum(m2.values())}; only theirs {sorted((theirs - m2).elements())[:10]}; only mine {sorted((m2 - theirs).elements())[:10]}')
    res = collections.Counter(); rcert = {}
    for l in open(E + '/residual-cases.tsv').read().split('\n')[1:]:
        p = l.split('\t')
        if len(p) > 8 and p[0] == 'kernel' and re.fullmatch(r'-?\d+', p[3]): res[(p[1], p[2], int(p[3]), p[4])] += 1; rcert[(p[1], p[2], int(p[3]), p[4])] = p[7]
    myres = collections.Counter(); mycert = {}
    for s in SEEDS:
        try:
            for l in open(f'{D}/census/tree.kernel.{s}.certs'):
                p = l.rstrip('\n').split('\t'); myres[(p[0], p[1], int(p[2]), p[3])] += 1; mycert[(p[0], p[1], int(p[2]), p[3])] = 'certified' if p[7].startswith('certified') else 'open'
        except FileNotFoundError: pass
    print(f'residual-cases.tsv (kernel): {sum(res.values())} rows; my certs lines {sum(myres.values())}; only theirs {sorted((res - myres).elements())[:8]}; only mine {sorted((myres - res).elements())[:8]}')
    print('   certificate status: mine', collections.Counter(mycert.values()), 'theirs', collections.Counter(rcert.values()), 'disagree', [(k, mycert[k], rcert[k]) for k in mycert if k in rcert and mycert[k] != rcert[k]][:8])
def walk():
    try: moved = json.load(open(f'{D}/census/moved.json'))
    except Exception: moved = []
    mk = set((m[1], m[2][0], m[2][1]) for m in moved if m[0] == 'kernel')
    n = 0; hits = []; same = 0; diff = []
    for s in SEEDS:
        if not os.path.exists(f'{L}/walk.{s}.rc'): continue
        n += 1
        try:
            for l in open(f'{D}/walk/{s}.walk'):
                o = json.loads(l)
                if (s, o['property'], o['case']) in mk: hits.append(o)
                else: same += 1
        except FileNotFoundError: pass
        a = load_cases(f'{D}/walk/{s}.cases'); b = load_cases(f'{D}/census/tree.kernel.{s}.cases')
        if a is not None and b is not None and any(a[k][:3] != b.get(k, ('',))[:3] for k in a): diff.append(s)
    print(f'== walk probe: seeds done {n}; walk problems on cases the round moved: {len(hits)}; on unmoved cases (the base\'s behaviour): {same}; probe logs differing from the census: {diff}')
    for h in hits[:30]: print('   ', json.dumps(h)[:400])
def trio():
    for side in ('tree', 'base'): summary(f'trio.{side}')
    def lines(side):
        try: return [json.loads(l) for l in open(f'{L}/trio.{side}.refused.jsonl')]
        except FileNotFoundError: return None
    b, t = lines('base'), lines('tree')
    if b is None or t is None: print('trio: PENDING'); return
    cl = lambda d: (re.search(r'class ([A-Z]) \(notBuilt', d.get('detail', '')) or [None, '?'])[1]
    key = lambda d: json.dumps({k: d[k] for k in d if k not in ()}, sort_keys=True)
    for side, x in (('base', b), ('tree', t)):
        srt = sorted(key(d) for d in x)
        print(f"   {side}: {len(x)} refused lines, sorted sha256 {hashlib.sha256(chr(10).join(srt).encode()).hexdigest()[:16]}, by class {dict(collections.Counter(cl(d) for d in x))}, by op {dict(collections.Counter(d.get('op') for d in x))}")
    kb = collections.Counter(key(d) for d in b); kt = collections.Counter(key(d) for d in t)
    print(f'   lines kept {sum((kb & kt).values())}, left {sum((kb - kt).values())}, NEW on the tree {sum((kt - kb).values())}')
    for k in list((kt - kb).elements())[:6]: print('      new:', k[:400])
def bands():
    b = summary('bands.base'); t = summary('bands.tree')
    if b and t:
        st = lambda d: {(f['name'].split('/plat/')[-1], x['fullName']): (x['status'], ' '.join(x.get('failureMessages') or [])[:200]) for f in d['testResults'] for x in f['assertionResults']}
        sb, stt = st(b), st(t)
        print('   tests whose status moved base -> tree:')
        for k in sorted(set(sb) | set(stt)):
            if sb.get(k, ('absent',))[0] != stt.get(k, ('absent',))[0]: print('     ', k[0], '::', k[1][:200], '::', sb.get(k, ('absent',))[0], '->', stt.get(k, ('absent', ''))[0], '::', stt.get(k, ('', ''))[1][:200])
        print('   red on both with a changed message:', [k for k in sb if k in stt and sb[k][0] == 'failed' and stt[k][0] == 'failed' and sb[k][1] != stt[k][1]])
    for seed in ('2', '20261011', '3', '1012', '1', '4'):
        row = []
        for side in ('base', 'tree'):
            try: txt = open(f'{L}/bbf.{side}.{seed}.log').read()
            except FileNotFoundError: row.append(f'{side} PENDING'); continue
            cells = [l.strip()[:230] for l in txt.split('\n') if l.startswith('B-FUZZ')]
            refs = [l for l in txt.split('\n') if l.startswith('REFUSAL')]
            fails = re.findall(r'(\d+) failed', txt)
            row.append(f"{side}: rc {rc(f'bbf.{side}.{seed}')}, REFUSAL lines {len(refs)}, failed {fails[-1] if fails else 0}")
            for c in cells: row.append('      ' + side + ' ' + c)
        print(f'   bbf seed {seed}:', '\n'.join(row))
def sound():
    for f in ('bfuzz', 'fidelity'):
        print(f'== sound.{f}: rc {rc("sound." + f)}')
        try:
            for l in open(f'{L}/sound.{f}.log'):
                if 'certificate sound' in l or 'cuts a chain' in l or 'Tests ' in l or 'failed' in l.lower() and 'Test' in l: print('   ', l.strip()[:300])
        except FileNotFoundError: pass
def related():
    R = D + '/related'
    tot = collections.Counter(); allred = []; files = 0
    for f in sorted(glob.glob(R + '/chunk-*.json')):
        d = js(f)
        if d is None: continue
        files += len(d['testResults'])
        for k in ('numTotalTests', 'numPassedTests', 'numFailedTests', 'numPendingTests', 'numFailedTestSuites'): tot[k] += d[k]
        allred += reds(d)
    rcs = collections.Counter(open(f).read().strip() for f in glob.glob(R + '/chunk-*.rc'))
    print(f'== related: rc {rc("related")}; chunk files {len(glob.glob(R + "/chunk-*.txt"))}, rcs {dict(rcs)}; test files {files}; {dict(tot)}')
    for r in allred: print('   RED', ' :: '.join(r)[:420])
def work():
    for f in sorted(glob.glob(D + '/work/*.jsonl')):
        n = os.path.basename(f)
        if n.startswith('rungs.') and not n.endswith('work.jsonl'):
            continue
        for l in open(f):
            o = json.loads(l)
            if 'calls' in o: print(n, os.path.basename(o['file']), {k: o[k] for k in o if k not in ('file',)})
            elif 'judged' in o: print(n, os.path.basename(o['file']), o.get('project'), {k: o[k] for k in ('judged', 'group', 'redOld', 'redNew', 'changed')}, o['cases'][:2])
    for side in ('tree', 'base'):
        for nm in ('q133', 's3seeds', 'held', 'line6.seed', 'line6'):
            p = f'{D}/work/{nm}.{side}.json'
            if os.path.exists(p): summary(f'work.{nm}.{side}' if not nm.startswith('line6') else f'{nm}.{side}', p)
    # line6 totals
    for side in ('tree', 'base'):
        for nm in ('line6', 'line6.seed'):
            tot = collections.Counter()
            try:
                for l in open(f'{D}/work/{nm}.{side}.jsonl'):
                    o = json.loads(l)
                    for k in ('judged', 'group', 'redOld', 'redNew', 'changed'): tot[k] += o[k]
                print(f'   {nm}.{side} totals', dict(tot))
            except FileNotFoundError: pass
def rungs():
    r = {}
    for side in ('base', 'tree'):
        try: r[side] = {json.loads(l)['id']: json.loads(l) for l in open(f'{D}/work/rungs.{side}.jsonl')}
        except FileNotFoundError: r[side] = None
    if not r['base'] or not r['tree']: print('rungs: PENDING'); return
    for i in r['tree']:
        b, t = r['base'].get(i, {}), r['tree'][i]
        f = lambda o: o.get('rung') or o.get('plat') or (o.get('code') or '') + ' ' + (o.get('detail') or '')[:60]
        print(f"   {i}: {f(b)} -> {f(t)}{'' if json.dumps(b, sort_keys=True) == json.dumps(t, sort_keys=True) else '   (MOVED)'}")
def roots():
    for f in sorted(glob.glob(L + '/root.*.log')):
        m = re.search(r'root ([0-9a-f]{32}); lanes (\d+), blocks (\d+)', open(f).read())
        print('  ', os.path.basename(f)[:-4], 'rc', rc(os.path.basename(f)[:-4]), m.groups() if m else 'no root line')
PARTS = {'near': near, 'mut': mut, 'census': census, 'walk': walk, 'trio': trio, 'bands': bands, 'sound': sound, 'related': related, 'work': work, 'rungs': rungs, 'roots': roots}
for a in (sys.argv[1:] or ['all']):
    for n, f in PARTS.items():
        if a in ('all', n):
            print(f'\n######## {n}'); f()
def extra():
    for n in ('poison.tiny', 'poison.cached', 'repin.bands', 'repin.q133'): summary(n)
    a = load_cases(D + '/work/poison.cases'); b = load_cases(D + '/work/poison2.cases'); c = load_cases(D + '/census/tree.kernel-tiny.5309.cases'); k = load_cases(D + '/census/tree.kernel.5309.cases')
    if a is not None:
        print('   poison (kernel-tiny, 5309) per-case lines', len(a))
        if b is not None: print('   poison + cached tryCuts: lines differing from the poison run', sum(1 for x in a if a[x][:3] != b.get(x, ('',))[:3]), 'of', len(a))
        for nm, o in (('the pure kernel-tiny census', c), ('the pure kernel census (keys in common)', k)):
            if o is not None: print(f'   poison vs {nm}: differing', sum(1 for x in a if x in o and a[x][:3] != o[x][:3]), 'common', sum(1 for x in a if x in o))
if len(sys.argv) > 1 and sys.argv[1] in ('extra', 'all'):
    print('\n######## extra'); extra()
def censusrc():
    for kind in ('census', 'walk', 'cwork', 'bbf'):
        c = collections.Counter(); bad = []
        for f in sorted(glob.glob(f'{L}/{kind}.*.rc')):
            r = open(f).read().strip(); n = os.path.basename(f)[:-3]
            side = 'tree' if '.tree.' in n or kind == 'walk' else 'base'
            c[(side, r)] += 1
            if r != '0':
                txt = open(f'{L}/{n}.log').read()
                fails = [l.strip()[:300] for l in txt.split('\n') if ' FAIL ' in l or 'AssertionError' in l or 'Error:' in l][:4]
                bad.append((n, r, fails))
        print(f'== {kind} job exit codes by side:', dict(c))
        for b in bad: print('   ', b[0], 'rc', b[1], *('\n        ' + x for x in b[2]))
if len(sys.argv) > 1 and sys.argv[1] in ('censusrc', 'all'):
    print('\n######## censusrc'); censusrc()
def q21x():
    for n in ('q211.base', 'q211.tree', 'q212.base', 'q212.tree'):
        summary(n)
        try: print('   refused lines', sum(1 for _ in open(f'{L}/{n}.refused.jsonl')))
        except FileNotFoundError: pass
if len(sys.argv) > 1 and sys.argv[1] in ('q21x', 'all'):
    print('\n######## q21x'); q21x()
def crim():
    for s in ('5101', '-6803', '7507', '5309'):
        def certs(p):
            try: return {tuple(l.split('\t')[:4]): ('certified' if l.rstrip('\n').split('\t')[7].startswith('certified') else 'open') for l in open(p)}
            except FileNotFoundError: return None
        a, b = certs(f'{D}/census/tree.kernel.{s}.certs'), certs(f'{D}/crim/{s}.certs')
        if a is None or b is None: print(f'   crim {s}: PENDING'); continue
        print(f'   C-RIM on the census refusals of seed {s}: {len(b)} refusals (tree {len(a)}), statuses that differ from the tree\'s: {[(k, a.get(k), b[k]) for k in b if a.get(k) != b[k]]}')
if len(sys.argv) > 1 and sys.argv[1] in ('crim', 'all'):
    print('\n######## crim'); crim()
