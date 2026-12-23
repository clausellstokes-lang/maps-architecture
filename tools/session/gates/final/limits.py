#!/usr/bin/env python3
"""limits.py <fusion|site> --old <commit> --new <commit> --out <list.json> [--legacy] [key=value ...] <run folders or branches...>

G12, for J852's D3: from the records of a pass on the old tree and the new tree's workLimits.json, (1) the runs with a batch at or
above a new limit, or cut by the old one, by seed, (2) the share of batches the new table cuts. A run none of whose batches reaches a new limit never sees
the table, so under D3 (b) its record stands. --new may be the old commit itself: then this is the final hit rate at the table in force.

  exit 0  the list is whole; D3 (a) holds (no stage of a run above 1 cut in 1 000 batches). The list may hold seeds.
  exit 1  the list is whole; a stage is above it
  exit 2  REFUSED: no list is written. A piece missing, twice, or of another tree; the new tree differs from the old in more than the
          table, tests and documents; or a BLIND spot: work the table limits and no record holds.

How a batch's new limit is found. A record keeps the limit its batch had, or the count read back from it.
  one law       limit = floor + perUnit x count: the count comes back exactly, and the new law is read at it.
  kernel batch  limit = the five kernel laws summed, four over a count of vertices and one over a count of faces, which the record
                does not keep apart. S8's faces and vertices stand in the ratio 1 : 16, so its count comes back exactly. S5c's counts
                are made from the growth limits of the same stage, which are kept, so its new limit is computed from them. For the rest
                the new limit is taken at the LEAST it can be for any split of the two counts: such a hit is 'possible', and the seed is
                on the list all the same.
  fixed limit   (S3's commit and trace, S5's prune, S8's portals) does not come from the table and does not move."""
import collections
import json
import math
import os
import re
import shutil
import sys
import tempfile

import fold
import kinds
import lib

VERTEX = ['insert.points', 'insert.attractQueries', 'insert.placementCandidates', 'insert.crossings']
FACE = 'tx.facesWalked'
KERNEL = VERTEX + [FACE]
FIXED = (1_000_000, 10_000_000, 1_000_000_000)
# what each stage's record must hold, by counter (bench/src/worklimits/fit.ts, STAGE_CHARGES; S8's kernel batches are run.py's own)
HOLDS = {'S1': KERNEL, 'S3': KERNEL + ['route.nodes'], 'S4': KERNEL + ['route.nodes'], 'S5': KERNEL + ['growth.proposals', 'growth.candidates', 'route.nodes'],
         'S6': KERNEL + ['grower.turns', 'field.cells'], 'S8': ['cut.kernelCalls', 'cut.recursionDepth', 'cut.candidates', 'kernel batch']}
READ = set(KERNEL) | {c for cs in HOLDS.values() for c in cs} | {'hydro.cells'}


def laws(text):
    out = {}
    for c, row in json.loads(text)['rows'].items():
        out[c] = {'unit': row['unit']['value'], 'log2': bool(row.get('log2', {}).get('value', False)), 'perUnit': row['perUnit']['value'], 'floor': row['floor']['value']}
    return out


def at_count(law, x):
    """The law at a count already in its form (the logarithm taken)."""
    return law['floor'] + (0 if law['unit'] == 'fixed' else law['perUnit'] * x)


def ceil_log2(n):
    return 0 if n <= 1 else math.ceil(math.log2(n) - 1e-12)


def near(a, b):
    return abs(a - b) <= 1e-9 * max(1.0, abs(a), abs(b))


class Table:
    def __init__(self, old, new):
        self.old, self.new = old, new
        self.fo, self.fn = (sum(t[c]['floor'] for c in KERNEL) for t in (old, new))
        self.vo, self.vn = (sum(t[c]['perUnit'] for c in VERTEX) for t in (old, new))
        self.wo, self.wn = old[FACE]['perUnit'], new[FACE]['perUnit']
        self.least = min(self.vn / self.vo, self.wn / self.wo)

    def one(self, counter, limit=None, units=None):
        """A single law's new limit, from the old limit or from the plain count."""
        o, n = self.old[counter], self.new[counter]
        if o['unit'] == 'fixed' or n['unit'] == 'fixed':
            return at_count(n, 0)
        if limit is not None:
            return at_count(n, max(0.0, (limit - o['floor']) / o['perUnit']))
        return at_count(n, ceil_log2(units) if n['log2'] else units)

    def was(self, counter, units):
        """The old law at a plain count."""
        o = self.old[counter]
        return at_count(o, 0 if o['unit'] == 'fixed' else ceil_log2(units) if o['log2'] else units)

    def kernel(self, limit, growth):
        """(new limit, is it exact) of a kernel batch with this old limit; growth: the stage's (proposals, candidates) old limits."""
        for f in FIXED:
            if near(limit, f):
                return limit, True
        for p, c in growth:
            v, w = math.ceil(4 * c) + 64, math.ceil(2 * p) + 64
            if near(limit, self.fo + self.vo * v + self.wo * w):
                pn, cn = self.one('growth.proposals', limit=p), self.one('growth.candidates', limit=c)
                return self.fn + self.vn * (math.ceil(4 * cn) + 64) + self.wn * (math.ceil(2 * pn) + 64), True
        return self.fn + max(0.0, limit - self.fo) * self.least, self.vn == self.vo and self.wn == self.wo and self.fn == self.fo

    def s8(self, limit):
        if any(near(limit, f) for f in FIXED):
            return limit
        return self.fn + max(0.0, limit - self.fo) / (16 * self.vo + self.wo) * (16 * self.vn + self.wn)


def batches_of(kind, r, s8, t, blind):
    """Every batch of a record as (stage, name, work, new limit, exact)."""
    out = []
    held = collections.defaultdict(set)
    at = f"seed {r['seed']} {r['run']}" if kind == 'fusion' else f"seed {r['seed']} {r['fixture']} {r['config']}"
    if kind == 'fusion':
        ran = r['order']
        grown = [x for x in r['work'] if x['stage'] == 'S5']
        single = [(x['stage'], x['counter'], x['work'], x['limit'], None) for x in r['work']]
        rows = r['stageRows']
        kernel = [x for x in rows if x['counter'] in KERNEL]
        for i in range(0, len(kernel), 5):
            five = kernel[i:i + 5]
            if [x['counter'] for x in five] != KERNEL or len({(x['stage'], x['units']) for x in five}) != 1:
                blind.add(f'{at}: its kernel rows are not whole batches of five counters')
                break
            u = five[0]['units']
            # the count is kept as max(1, count): a 1 may be anything below it, so it is read as none
            limit = t.fo + (u if u > 1 else 0) * (t.vo + t.wo)
            out.append((five[0]['stage'], sum(x['work'] for x in five), limit, False))
        single += [(x['stage'], x['counter'], x['work'], None, x['units']) for x in rows if x['counter'] not in KERNEL]
        growth = list(zip([x['limit'] for x in grown if x['counter'] == 'growth.proposals'], [x['limit'] for x in grown if x['counter'] == 'growth.candidates']))
    else:
        ran = [s for s, o in r['stages'].items() if o == 'ok']
        for b in r['kernelBatches']:
            if not b['committed'] and b['code'] is None:
                continue
            out.append((b['stage'], sum(b['counts'].values()), b['limit'], b['code'] == 'E_WORK_LIMIT'))
        single = [('S1', 'hydro.cells', r['work']['hydro.cells']['work'], None, r['work']['hydro.cells']['units'])] if 'hydro.cells' in r['work'] else []
        for s, cs in r['stageRows'].items():
            for c, xs in cs.items():
                for x in xs:
                    # the site record keeps growth's count read back from the limit, at least 1
                    single.append((s, c, x['work'], None, x['units'] if not c.startswith('growth.') or x['units'] > 1 else 0))
        for c, s in (('grower.turns', 'S6'), ('field.cells', 'S6')):
            if c in r['work'] and not any(x[1] == c for x in single):
                single.append((s, c, r['work'][c]['work'], None, r['work'][c]['units']))
        g = r['stageRows'].get('S5', {})
        growth = [(t.old['growth.proposals']['floor'] + t.old['growth.proposals']['perUnit'] * a['units'], t.old['growth.candidates']['floor'] + t.old['growth.candidates']['perUnit'] * b['units'])
                  for a, b in zip(g.get('growth.proposals', []), g.get('growth.candidates', []))]
    done = []
    for stage, work, limit, cut in out:
        held[stage] |= set(KERNEL)
        new, exact = t.kernel(limit, growth if stage == 'S5' else [])
        done.append((stage, 'kernel batch', work, new, exact, cut or work >= limit))
    for stage, c, work, limit, units in single:
        held[stage].add(c)
        done.append((stage, c, work, t.one(c, limit=limit, units=units), True, work >= (limit if limit is not None else t.was(c, units))))
    if 'S8' in ran:
        if s8 is None:
            blind.add("S8's district batches: these records hold no work for them (longrun.sh's do not; run.py's do)")
        else:
            held['S8'].add('kernel batch')
            asked = sum(x[1] == 'cut.kernelCalls' and x[0] == 'S8' for x in single)
            if len(s8) < asked:
                blind.add(f"S8's district batches: {len(s8)} recorded for {asked} districts ({at})")
            for b in s8:
                if b['work'] is None:   # a refused batch: its work is not known
                    done.append(('S8', 'kernel batch', math.inf, t.s8(b['limit']), False, b['code'] == 'E_WORK_LIMIT'))
                else:
                    done.append(('S8', 'kernel batch', b['work'], t.s8(b['limit']), True, b['code'] == 'E_WORK_LIMIT' or b['work'] >= b['limit']))
    for s in ran:
        gone = [c for c in HOLDS.get(s, []) if c not in held[s]]
        if gone and not (s == 'S8' and s8 is None and gone == ['kernel batch']):
            blind.add(f"{s}: a record holds no {', '.join(gone)} ({at})")
    return at, done


ALLOWED = re.compile(r'^plat/(packages/tables/data/workLimits\.json|docs/.*|(packages/[\w-]+|bench|tools)/test/.*|.*\.test\.(ts|mjs))$')


def main(argv):
    kind, opts, args, sources, legacy, i = argv[0], {}, {}, [], False, 1
    while i < len(argv):
        a = argv[i]
        if a in ('--old', '--new', '--out'):
            opts[a[2:]] = argv[i + 1]
            i += 1
        elif a == '--legacy':
            legacy = True
        elif re.fullmatch(r'[a-z]+=.*', a):
            k, v = a.split('=', 1)
            args[k] = v
        else:
            sources.append(a)
        i += 1
    if kind not in ('fusion', 'site') or set(opts) != {'old', 'new', 'out'} or not sources:
        raise SystemExit(__doc__)
    if os.path.exists(opts['out']):
        os.remove(opts['out'])
    old, new = lib.tree_of(opts['old']), lib.tree_of(opts['new'])
    plan = kinds.plan(kind, args, None)
    tmp = tempfile.mkdtemp(prefix='limits-')
    try:
        runs = fold.gather(sources, tmp)
        pieces, bad = lib.load_pieces([d for _, d in runs])
        good, more = fold.verify(kind, plan, pieces, old, legacy)
        problems = bad + more
        moved = [x for x in lib.git('diff', '--no-renames', '--name-only', old['commit'], new['commit'], '--', 'plat').split('\n') if x and not ALLOWED.match(x)]
        if moved:
            problems.append(f'the new tree changes more than the table, tests and documents, so no old record stands: {lib.some(moved)}')
        t = Table(*(laws(lib.git('show', f"{x['commit']}:plat/packages/tables/data/workLimits.json")) for x in (old, new)))
        blind = set()
        for c in sorted(set(t.old) | set(t.new)):
            if t.old.get(c) != t.new.get(c) and c not in READ:
                blind.add(f'{c}: its row changed and no record holds its work')
        groups = collections.defaultdict(lambda: [0, 0, 0])   # batches, certain cuts, possible ones
        hits, seeds, closest = [], set(), {}
        for e, d in good or []:
            data = lib.read_json(os.path.join(d, 'data.json'))
            recs = [x['record'] for x in data['results']] if kind == 'site' and 'results' in data else data['records']
            want = [s for s in e['spec']['seeds'] for _ in range(2 if kind == 'fusion' else 4)]
            if sorted(x['seed'] for x in recs) != want:
                problems.append(f"piece {e['id']}: holds seeds {[x['seed'] for x in recs]}, its order was {e['spec']['seeds']}")
                continue
            s8 = {(x['seed'], x['run']): x['batches'] for x in data.get('s8', [])}
            for r in recs:
                who = r['run'] if kind == 'fusion' else f"{r['fixture']} {r['config']}"
                at, batches = batches_of(kind, r, s8.get((r['seed'], r.get('run'))) if 's8' in data else None, t, blind)
                for stage, c, work, limit, exact, cut in batches:
                    g = groups[(who, stage, c)]
                    g[0] += 1
                    share = work / limit if limit > 0 else math.inf
                    if share > closest.get((stage, c), (0, ''))[0]:
                        closest[(stage, c)] = (share, at)
                    if cut and work < limit:   # the old table cut it: its work stopped there and says nothing about a higher limit
                        g[2] += 1
                        seeds.add(r['seed'])
                        hits.append({'at': at, 'seed': r['seed'], 'stage': stage, 'counter': c, 'work': work, 'newLimit': round(limit, 3), 'certain': False, 'cutByTheOldTable': True})
                    elif work >= limit:
                        g[1 if exact else 2] += 1
                        seeds.add(r['seed'])
                        hits.append({'at': at, 'seed': r['seed'], 'stage': stage, 'counter': c, 'work': work if work != math.inf else None, 'newLimit': round(limit, 3), 'certain': exact})
        if problems or blind:
            if good and not problems:   # what the records do hold, said and not written
                print(f"what these records hold: {sum(g[0] for g in groups.values())} batches, {sum(g[1] for g in groups.values())} certain and {sum(g[2] for g in groups.values())} possible hits, on seeds {lib.short_ints(seeds) or 'none'}; "
                      + '; '.join(f"{' '.join(k)} {g[1]} + {g[2]} of {g[0]}" for k, g in sorted(groups.items()) if g[1] + g[2]))
            text = [f'REFUSED: no list. {len(problems)} problem(s), {len(blind)} blind spot(s).'] + ['- ' + p for p in problems] + ['- BLIND: ' + b for b in sorted(blind)[:40]]
            print('\n'.join(text))
            return 2
        n, sure, maybe = (sum(g[k] for g in groups.values()) for k in range(3))
        worst = max(groups.items(), key=lambda x: (x[1][1] + x[1][2]) / x[1][0])
        rate = 1000 * (worst[1][1] + worst[1][2]) / worst[1][0]
        holds = rate <= 1
        lib.write_json(opts['out'], {'kind': kind, 'args': args, 'oldTree': old, 'newTree': new, 'seeds': sorted(seeds), 'blind': [], 'batches': n, 'cut': sure, 'possiblyCut': maybe,
                                     'worstPerThousand': round(rate, 4), 'worstAt': ' '.join(worst[0]), 'd3a': holds, 'hits': hits})
        print(f"{kind}: {len(good)} pieces, {n} batches; at or above a limit of {new['commit'][:8]}'s table: {sure} for certain, {maybe} possibly = {1000 * (sure + maybe) / n:.3f} per 1000 over all")
        print(f"worst stage: {' '.join(worst[0])}: {worst[1][1]} + {worst[1][2]} of {worst[1][0]} = {rate:.3f} per 1000: D3 (a) {'holds' if holds else 'DOES NOT hold'} (at most 1)")
        print(f"runs to do again on {new['commit'][:8]} (D3 (b)): {len(seeds)} seeds" + (f': run.py <name> {new["commit"][:8]} 3 {kind} seeds={lib.short_ints(seeds)}' if seeds else ''))
        print('closest to its limit, by stage and counter: ' + '; '.join(f'{s} {c} {100 * x:.1f} % ({at})' for (s, c), (x, at) in sorted(closest.items())))
        return 0 if holds else 1
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    sys.exit(lib.guarded(main, sys.argv[1:]))
