#!/usr/bin/env python3
"""sum.py: the census store of check/M0-c-01-close-s9 (census/<family>/<seed>.json) read: refusals by family, and every slice's own checks."""
import json, glob, os, sys
D = '/home/user/maps-scratch/waves/check-M0-c-01/census'
DECLARED = {('relief60t', 12), ('relief60t', 23), ('rivert', 149), ('rivert', 280)}
WANT = {'flat': 23, 'river': 23, 'relief60': 15, 'relief3000': 15, 'relief60c': 2, 'flat240': 30, 'flat300': 20, 'flat400': 20, 'smallriver': 1000, 'relief60t': 300, 'rivert': 300}
tot = 0; fifth = []
for fam in sorted(WANT):
    recs = [json.load(open(f)) for f in glob.glob(f'{D}/{fam}/*.json')]
    tot += len(recs)
    ref = sorted((r['seed'], r['until'], r.get('bugs'), (r.get('details') or [''])[0][:110], (r.get('threw') or '')[:120]) for r in recs if r.get('bugs') or r.get('threw'))
    bad = {}
    def flag(r, what): bad.setdefault(what, []).append(r['seed'])
    worst = (0, None); over = []; noslice = []
    for r in recs:
        s = r.get('slice')
        if s is None: noslice.append(r['seed']); continue
        if s['rings'] != 1: flag(r, 'rings != 1')
        if not s['simple']: flag(r, 'outline not simple')
        if not s['rounded']: flag(r, 'not rounded')
        if s['landCells'] != s['thresholdCells'] or s['landCells'] != s['dryTleT']: flag(r, f"land != the threshold's")
        if s['nGates'] != s['n'] or s['dropped'] or s['unserved']: flag(r, 'gates != n, or dropped / unserved')
        if not (s['plazaIn'] and s['plazaClear']): flag(r, 'plaza not inside and clear')
        if not (s['sites'] and s['dests']): flag(r, 'site or destination off its gate')
        for g in s['gates']:
            if not g['onOutline']: flag(r, 'a gate off the outline')
            if not (g['onContour'] and g['atCrossing']): flag(r, 'a gate off the contour crossing (moved off a shore, C-0601, or wrong)')
            if not g['firstExit'] or g['reenters']: flag(r, 'a gate not the first exit, or a route re-entering')
        c = s['corner']
        if c['worst'] > worst[0]: worst = (c['worst'], r['seed'])
        if c['over60']: over.append((r['seed'], c['worst']))
        if s['rungs']: flag(r, 'rungs: ' + ','.join(sorted(set(s['rungs']))))
    print(f"{fam}: {len(recs)} of {WANT[fam]} towns; refused {len(ref)}: {ref}")
    print(f"   no slice: {noslice}; sharpest outward corner {worst[0]} (seed {worst[1]}); towns with a corner over 60: {len(over)} {sorted(over)[:20]}")
    for k, v in sorted(bad.items()): print(f"   {k}: {len(v)} towns {sorted(v)[:25]}")
    for r in ref:
        if (fam, r[0]) not in DECLARED: fifth.append((fam,) + r)
print(f"towns read: {tot} of {sum(WANT.values())}")
print("REFUSALS NOT AMONG THE FOUR DECLARED (each a failing line unless a census town of CITY/frames was refused before too):", fifth if fifth else 'none')
