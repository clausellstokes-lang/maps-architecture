#!/usr/bin/env python3
"""roundcount.py [-v] : how many of M0's repair rounds are done, by one rule, for the one figure the owner is told.

A round is an entry (id, round) of specs.json `rounds`, on the working line or on a child's branch: S<n>, or C<n> for the consolidation rounds. It is DONE when its verdict file stands on the working line or on the integration tree (only a round with a
PASS, or one whose check asked for a missing test alone that has been laid, gets there), or stands with the verdict PASS on a branch wip/*. Verdict files: plat/docs/build/checks/<ID>-s<n>.md, -c<n>.md for the
consolidation rounds; rounds older than that form have <ID>.md. TOTAL = done + bound and not done + what is still to bind (TO_BIND below: kept by hand, each with its reason).
What the finish line of 2026-12-26 (J922) put on the list of leftovers (ON_LIST; docs/validation/m0-remaining-2026-12-22/leftovers.md) is printed by itself and stands in no total."""
import json, re, subprocess, sys
R = '/home/user/maps-architecture'
TO_BIND = {'M0-b-03 S14': 'the longest blocks', 'M0-e-04 S10': 'quarters inside', 'M0-c-03 S12': "first main roads along the map's edge", 'M0-c-03 S13': 'main roads at gates, bridges, the square', 'M0-e-02 S7': "the river's line", 'M0-e-02 S8': "side rivers' line", 'M0-e-03 S9': 'side rivers: folds, courses', 'M0-a-09 S28': 'the exact read served', 'M0-c-01 S25': 'steep ground', 'M0-c-04 S25': "the shared line's second pass", 'M0-c-04 S18': 'lanes of loose groups, thin suburbs', 'M0-c-05 S12': 'faces no street divides', 'M0-c-01 S21': 'square, bridges, gates', 'M0-c-02 S20': "the wall's own line", 'M0-e-03 S6': 'rivers', 'M0-e-04 S9': 'quarters outside', 'M0-c-04 S17': 'main roads side by side',
           'M0-a-07 S6': 'kernel, Q311 Q348', 'M0-a-05 S24': 'last refused lines', 'M0-a-09 S23': 'joining of shapes', 'M0-a-08 S9': 'with it', 'M0-c-04 S8': 'contracts', 'M0-x-04 S5': 'stored references', 'M0-e-06 last': 'end of the phase', 'M0-f-03b S3': 'end of the phase: the work limits fitted on the last summaries (the runbook, step 2)', 'M0-f-03b S4': 'end of the phase',
           'batch 4': 'small edits', 'batch 5': 'small edits', 'M0-c-02 S22': 'three rows of speed', 's5-speed-2': 'two rows of speed', 'end-of-phase batch': 'tools and records'}
# On the list of leftovers since J922: later, or never; no total holds them.
ON_LIST = {'M0-e-02 S8', 'M0-e-03 S9', 'M0-a-07 S6', 'M0-c-02 S22', 's5-speed-2', 'M0-x-04 S5', 'batch 4', 'batch 5', 'M0-c-03 S15', 'M0-c-04 S31'}
# Rounds of the first flows and one consolidation round, done long ago, whose check stands in <ID>.md or in the round's notes.
OLD = {('M0-c-06', 's0'), ('M0-c-07', 's0'), ('M0-f-02b', 's0'), ('M0-f-03b', 's0'), ('M0-k-07', 's0'), ('M0-t-00', 's0'), ('M0-x-04', 'c1')}
def g(*a):
    r = subprocess.run(['git', '-C', R, *a], capture_output=True); return r.stdout.decode('utf-8', 'replace') if r.returncode == 0 else ''
refs = ['HEAD', 'origin/wip/wall-joined-3'] + sorted({l for l in g('for-each-ref', '--format=%(refname:short)', 'refs/remotes/origin/wip').split('\n') if l and re.search(r'/child-', l) and not l.endswith('-runs')})
rounds, done, seen = {}, {}, set()
for r in refs:
    s = g('show', r + ':workflows/lane-prompts/session-fix-cloud/specs.json')
    if s and hash(s) not in seen:
        seen.add(hash(s))
        for x in json.loads(s)['rounds']:
            m = re.fullmatch(r'([SC]?)(\d+)', str(x.get('round') or x['from'])); k = (m.group(1) or 'S').lower() + m.group(2) if m else f"s{x['from']}"
            rounds.setdefault((x['id'], k), r)
ls = {r: set(x.split('/')[-1] for x in g('ls-tree', '--name-only', r, 'plat/docs/build/checks/').split('\n') if x) for r in refs}
for (i, n) in rounds:
    for r in refs:
        f = f'{i}-{n}.md' if f'{i}-{n}.md' in ls[r] else None
        if f is None and r == 'HEAD' and (i, n) in OLD: f = f'{i}.md'
        if f is None: continue
        if r in refs[:2]: done[(i, n)] = (r, f); break
        t = g('show', f'{r}:plat/docs/build/checks/{f}')[:6000]
        if re.search(r'verdict[^A-Za-z]{0,12}(?:is\s+)?\**PASS', t, re.I): done[(i, n)] = (r, f); break
# Batches of small edits have no entry in specs.json: counted by hand once they have landed.
BATCHES = {'batch 3': '7ccbfacd9', 'named towns 1': '7e56dc1b9'}
open_ = sorted(k for k in rounds if k not in done)
name = lambda k: f'{k[0]} {k[1].upper()}'
bound = [k for k in open_ if name(k) not in ON_LIST]; tb = [k for k in TO_BIND if k not in {name(x) for x in rounds} and k not in ON_LIST]
print(f'done {len(done)+len(BATCHES)} (batches {len(BATCHES)}, on the working line {sum(1 for v in done.values() if v[0]=="HEAD")}, on the integration tree {sum(1 for v in done.values() if v[0].endswith("wall-joined-3"))}, checked on their branches {sum(1 for v in done.values() if "/child-" in v[0])}); bound and not done {len(bound)}; still to bind {len(tb)}; total {len(done)+len(BATCHES)+len(bound)+len(tb)}')
print('not done:', ', '.join(map(name, bound))); print('to bind:', ', '.join(tb)); print('on the list, in no total:', ', '.join(sorted(ON_LIST)))
if '-v' in sys.argv:
    for k, v in sorted(done.items()): print(name(k), *v)
