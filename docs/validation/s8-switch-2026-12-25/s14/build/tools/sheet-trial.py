"""The fault sheet: what is wrong on whole towns, counted.

  python3 sheet.py <raw folder> <out folder> [--jobs N]   measures every town, writes one row a town, prints the table
  python3 sheet.py --compare <out folder A> <out folder B>               two runs side by side, paired by town
  python3 sheet.py --town <name> <out folder>                            every hit of one town with its place in metres from the market
"""
import argparse, glob, hashlib, json, os, sys, time, traceback
from collections import defaultdict
from multiprocessing import Pool
from statistics import median

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from geom import FAMILIES, Town, family, read
from measures import LACK, MEASURES, NA

CODE = hashlib.sha256(b''.join(open(os.path.join(HERE, f), 'rb').read() for f in ('geom.py', 'measures.py'))).hexdigest()[:12]
SMALL = 'river 30x6'
STAGES = ('S1', 'S3', 'S4', 'S5', 'S6', 'S8')


def no_map(d):
    """Why a town has no map: (stage, text), or None. A stage that refuses is in the line's log; a throw in `thrown`."""
    if d.get('log'):
        return d['log'][0].split(' ')[0], d['log'][0][:300]
    if d.get('thrown'):
        ran = [s for s in STAGES if s in d.get('ms', {})]
        return (ran[-1] if ran else '?'), 'thrown: ' + d['thrown'][:300]
    if not d.get('stages') or not d.get('walls'):
        return '?', 'the line holds no stage or no wall'
    if not d.get('six') or not d['six'].get('dis'):
        return 'S6', 'the line holds no quarter'
    return None


def measure_town(path):
    """One town's row: per measure the amount and the hits, or why there is none."""
    name = os.path.basename(path).rsplit('.', 1)[0]
    row = dict(town=name, family=family(name), code=CODE, mtime=os.stat(path).st_mtime_ns)
    if path.endswith('.dead'):
        return dict(row, nomap=['?', 'the run died: ' + open(path).read()[:200]], ms={}, res={})
    try:
        d = read(path)
    except json.JSONDecodeError:
        return None
    if d is None:
        return None
    row.update(nomap=no_map(d), ms=d.get('ms', {}), fields=d.get('sheet', 0), res={})
    f = d.get('failures')
    row['report'] = dict(failures=len(f) if isinstance(f, list) else f, named=(d.get('fails') or [])[:3], rows=d.get('rows'))
    if row['nomap']:
        return row
    t = Town(d, name)
    for m in MEASURES:
        t.figure = None
        try:
            hits = [[round(h[0], 4), round(h[1]), round(h[2]), h[3]] for h in m['run'](t)]
            row['res'][m['no']] = dict(hits=hits, **({} if t.figure is None else {'figure': round(t.figure, 4)}))
        except NA as e:
            row['res'][m['no']] = dict(na=str(e))
        except LACK as e:
            row['res'][m['no']] = dict(lack=str(e))
        except Exception as e:
            # A fault of the sheet itself: told in the table, never counted as a sound town.
            row['res'][m['no']] = dict(broken=f'{type(e).__name__}: {e}', where=traceback.format_exc().strip().splitlines()[-3].strip())
    return row


def work(job):
    path, out = job
    row = measure_town(path)
    if row is not None:
        with open(out + '.new', 'w') as f:
            json.dump(row, f, separators=(',', ':'))
        os.replace(out + '.new', out)
    return row


def rows_of(raw, out, jobs):
    """The rows of a folder of raw lines, each measured anew only when its raw file or the measures have changed."""
    os.makedirs(out, exist_ok=True)
    paths = sorted(glob.glob(raw + '/*.jsonl') + [p for p in glob.glob(raw + '/*.dead') if not os.path.exists(p[:-5] + '.jsonl') or not os.path.getsize(p[:-5] + '.jsonl')])
    rows, todo = [], []
    for p in paths:
        o = os.path.join(out, os.path.basename(p).rsplit('.', 1)[0] + '.json')
        try:
            r = json.load(open(o))
            if r['code'] == CODE and r['mtime'] == os.stat(p).st_mtime_ns:
                rows.append(r)
                continue
        except (OSError, ValueError, KeyError):
            pass
        todo.append((p, o))
    t0 = time.time()
    if todo:
        with Pool(jobs) as pool:
            got = pool.map(work, todo, 1)
        half = [j[0] for j, r in zip(todo, got) if r is None]
        rows += [r for r in got if r is not None]
        print(f'{len(todo)} towns measured in {time.time() - t0:.0f} s' + (f'; {len(half)} files hold no whole line yet: {", ".join(os.path.basename(h) for h in half[:5])}' if half else ''), file=sys.stderr)
    return sort(rows)


def load(out):
    return sort([json.load(open(p)) for p in glob.glob(out + '/*.json')])


def sort(rows):
    def key(r):
        seed = r['town'].replace('-30x6', '').rsplit('-', 1)[1]
        return FAMILIES.index(r['family']) if r['family'] in FAMILIES else 99, int(seed)
    return sorted(rows, key=key)


def amount(m, res):
    a = [h[0] for h in res['hits']]
    return 0 if not a else min(a) if m['how'] == 'min' else max(a) if m['how'] == 'max' else sum(a)


def num(x):
    return f'{x:,.0f}'.replace(',', ' ') if abs(x) >= 100 or x == int(x) else f'{x:.1f}' if abs(x) >= 10 else f'{x:.2f}'


def summary(rows):
    """Per measure: the towns measured, those with the fault, the total, the worst, by family."""
    laid = [r for r in rows if not r['nomap']]
    out = []
    for m in MEASURES:
        got = [(r, r['res'].get(m['no'], dict(lack='an older row'))) for r in laid]
        ok = [(r, x) for r, x in got if 'hits' in x]
        every = [(r, x, amount(m, x)) for r, x in ok if x['hits']]
        inn = lambda r: m['small'] or r['family'] != SMALL
        fam = {f: (sum(1 for r, _, _ in every if r['family'] == f), sum(1 for r, _ in ok if r['family'] == f)) for f in FAMILIES}
        ok, bad = [q for q in ok if inn(q[0])], [q for q in every if inn(q[0])]
        worst = (min if m['how'] == 'min' else max)(bad, key=lambda b: b[2], default=None)
        figs = [x['figure'] for _, x in ok if x.get('figure') is not None]
        out.append(dict(m=m, ok=len(ok), bad=bad, worst=worst, fam=fam, figure=median(figs) if figs else None, lack=[(r['town'], x['lack']) for r, x in got if 'lack' in x],
                        broken=[(r['town'], x['broken']) for r, x in got if 'broken' in x], na=sum(1 for _, x in got if 'na' in x)))
    return out


def total(m, bad):
    if not bad:
        return '0'
    v = [b[2] for b in bad]
    return f'least {num(min(v))} {m["unit"]}' if m['how'] == 'min' else f'most {num(max(v))} {m["unit"]}' if m['how'] == 'max' else f'{num(sum(v))} {m["unit"]}'


def table(rows):
    fams = [f for f in FAMILIES if any(r['family'] == f for r in rows)]
    lost = [r for r in rows if r['nomap']]
    laid = [r for r in rows if not r['nomap']]
    print(f'{len(rows)} towns, {len(laid)} with a map. A cell is: towns with the fault / towns measured. A town without a map counts in line 1 alone.\n')
    print('| no | measure | threshold | queue | towns | total | worst town | first three | ' + ' | '.join(fams) + ' |')
    print('|' + '---|' * (8 + len(fams)))
    cell = lambda f: f'{sum(1 for r in lost if r["family"] == f)} / {sum(1 for r in rows if r["family"] == f)}'
    print(f'| 1 | no map | any | Q287, Q316 to Q318, Q355 | {len(lost)} / {len(rows)} | {len(lost)} towns | {lost[0]["town"] if lost else "-"} | {", ".join(r["town"] for r in lost[:3]) or "-"} | ' + ' | '.join(cell(f) for f in fams) + ' |')
    notes = []
    for s in summary(rows):
        m = s['m']
        if m['tell']:
            if s['ok']:
                notes.append(f'{m["no"]}, no fault: {m["name"]}: {total(m, s["bad"])} in {len(s["bad"])} of {s["ok"]} towns' + (f', most in {s["worst"][0]["town"]} ({num(s["worst"][2])})' if s['worst'] else '') + (f'; {m["figure"]}: {num(s["figure"])}' if s['figure'] is not None else '') + '.')
            if s['broken']:
                notes.append(f'{m["no"]}: THE MEASURE BROKE on {len(s["broken"])} towns: {s["broken"][0][0]}, {s["broken"][0][1]}')
            continue
        if s['ok'] == 0:
            why = 'not measured: ' + (f'the field {s["lack"][0][1]} is not on the lines' if s['lack'] else f'the measure broke ({s["broken"][0][1]})' if s['broken'] else 'no town has the thing' if s['na'] else 'no town')
            if m['need'] == 'S8' and not s['lack'] and not s['broken']:
                why = 'not measured: these towns are laid to S6'
            print(f'| {m["no"]} | {m["name"]} | {m["limit"]} | {m["queue"]} | {why} | - | - | - | ' + ' | '.join('-' for _ in fams) + ' |')
        else:
            w = f'{s["worst"][0]["town"]} ({num(s["worst"][2])})' if s['worst'] else '-'
            print(f'| {m["no"]} | {m["name"]} | {m["limit"]} | {m["queue"]} | {len(s["bad"])} / {s["ok"]} | {total(m, s["bad"])} | {w} | {", ".join(b[0]["town"] for b in s["bad"][:3]) or "-"} | '
                  + ' | '.join(f'{s["fam"][f][0]} / {s["fam"][f][1]}' if s['fam'][f][1] else '-' for f in fams) + ' |')
            if not m['small'] and s['fam'][SMALL][1]:
                notes.append(f'{m["no"]}: the small frame ({SMALL}) stands in its own column alone; it has this by its size.')
            if s['lack']:
                notes.append(f'{m["no"]}: {len(s["lack"])} towns not measured, the field {s["lack"][0][1]} is not on their line.')
        if s['broken']:
            notes.append(f'{m["no"]}: THE MEASURE BROKE on {len(s["broken"])} towns, which are in no count: {s["broken"][0][0]}, {s["broken"][0][1]}')
        if s['figure'] is not None:
            notes.append(f'{m["no"]}: {m["figure"]}: {num(s["figure"])}.')
    for st in STAGES:
        have = [r for r in laid if st in r['ms']]
        if not have:
            print(f'| 12 | seconds in {st} | none | - | not measured: the stage did not run | - | - | - | ' + ' | '.join('-' for _ in fams) + ' |')
            continue
        v = {f: [r['ms'][st] / 1000 for r in have if r['family'] == f] for f in fams}
        w = max(have, key=lambda r: r['ms'][st])
        print(f'| 12 | seconds in {st} | none | - | {len(have)} measured | {sum(r["ms"][st] for r in have) / 1000:.0f} s, middle {median(r["ms"][st] for r in have) / 1000:.1f} | {w["town"]} ({w["ms"][st] / 1000:.1f}) | - | ' + ' | '.join(f'{median(v[f]):.1f}' if v[f] else '-' for f in fams) + ' |')
    if lost:
        print('\nTowns without a map (stage, text):\n')
        for r in lost:
            print(f'- {r["town"]}: {r["nomap"][0]}: {r["nomap"][1][:220]}')
    for text, bad, known in (('failures in the run\'s own report', [r for r in laid if (r.get('report') or {}).get('failures') or (r.get('report') or {}).get('named')], [r for r in laid if (r.get('report') or {}).get('failures') is not None]),
                             ('stage rows that do not hold (`rows`)', [r for r in laid if (r.get('report') or {}).get('rows')], [r for r in laid if (r.get('report') or {}).get('rows') is not None])):
        more = [f'{r["town"]} {str(r["report"]["named"][:1] if "failures" in text else r["report"]["rows"][:3])[:160]}' for r in bad[:5]]
        notes.insert(0, f'1: {text}: {len(bad)} of {len(known)} towns that tell them' + (': ' + '; '.join(more) if bad else '') + '.')
    if notes:
        print('\nBeside the table:\n')
        for n in notes:
            print('- ' + n)


def compare(a, b):
    """Two runs, only the towns both hold; the towns that gained and lost each fault are named."""
    A, B = ({r['town']: r for r in load(x)} for x in (a, b))
    both = [k for k in A if k in B]
    if not both:
        sys.exit('no town stands in both runs')
    if len({r['code'] for r in [*A.values(), *B.values()]}) > 1:
        print('CAUTION: the rows were made by different versions of the measures. Run the sheet on both raw folders again.\n')
    print(f'{len(both)} towns in both runs (A has {len(A)}, B has {len(B)}). Each measure reads the towns it could measure in both.\n')
    print('| no | measure | A towns | B towns | A total | B total | gained in B | gone in B |\n|' + '---|' * 8)
    la, lb = ({k for k in both if X[k]['nomap']} for X in (A, B))
    names = lambda s: f'{len(s)}: ' + ', '.join(s[:4]) + (' …' if len(s) > 4 else '') if s else '0'
    order = lambda s: [k for k in both if k in s]
    print(f'| 1 | no map | {len(la)} / {len(both)} | {len(lb)} / {len(both)} | {len(la)} | {len(lb)} | {names(order(lb - la))} | {names(order(la - lb))} |')
    for m in MEASURES:
        n = m['no']
        two = [k for k in both if 'hits' in A[k]['res'].get(n, {}) and 'hits' in B[k]['res'].get(n, {})]
        if not two:
            print(f'| {n} | {m["name"]} | not measured in both | | | | | |')
            continue
        if not m['small']:
            two = [k for k in two if A[k]['family'] != SMALL]
        x, y = ([(X[k], X[k]['res'][n], amount(m, X[k]['res'][n])) for k in two if X[k]['res'][n]['hits']] for X in (A, B))
        sx, sy = ({r[0]['town'] for r in q} for q in (x, y))
        print(f'| {n} | {m["name"]}{" (a figure, no fault)" if m["tell"] else ""} | {len(x)} / {len(two)} | {len(y)} / {len(two)} | {total(m, x)} | {total(m, y)} | {names(order(sy - sx))} | {names(order(sx - sy))} |')
    for st in STAGES:
        two = [k for k in both if st in A[k]['ms'] and st in B[k]['ms'] and not A[k]['nomap'] and not B[k]['nomap']]
        if two:
            p, q = (median(X[k]['ms'][st] for k in two) / 1000 for X in (A, B))
            print(f'| 12 | seconds in {st}, middle town of {len(two)} | {p:.1f} | {q:.1f} | {sum(A[k]["ms"][st] for k in two) / 1000:.0f} s | {sum(B[k]["ms"][st] for k in two) / 1000:.0f} s | | |')


def town(name, out):
    p = os.path.join(out, name + '.json')
    if not os.path.exists(p):
        sys.exit(f'no row {p}; run the sheet on the raw folder first')
    r = json.load(open(p))
    print(f'{name} ({r["family"]}), seconds by stage {({k: round(v / 1000, 1) for k, v in r["ms"].items()})}')
    if r['nomap']:
        return print(f'1 no map: {r["nomap"][0]}: {r["nomap"][1]}')
    for m in MEASURES:
        x = r['res'].get(m['no'], {})
        for h in sorted(x.get('hits', []), key=lambda h: -h[0]):
            print(f'{m["no"]:>4} {m["name"]}{" (a figure, no fault)" if m["tell"] else ""}: at ({h[1]}, {h[2]}): {h[3]}')
        if 'broken' in x:
            print(f'{m["no"]:>4} {m["name"]}: THE MEASURE BROKE: {x["broken"]} in {x["where"]}')
        if 'lack' in x:
            print(f'{m["no"]:>4} {m["name"]}: not measured, the field {x["lack"]} is not on the line')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('folders', nargs='+')
    p.add_argument('--compare', action='store_true')
    p.add_argument('--town')
    p.add_argument('--jobs', type=int, default=2)
    a = p.parse_args()
    if a.town:
        town(a.town, a.folders[0])
    elif len(a.folders) != 2:
        p.error('two folders are needed')
    elif a.compare:
        compare(*a.folders)
    else:
        table(rows_of(a.folders[0], a.folders[1], a.jobs))
