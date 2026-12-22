#!/usr/bin/env python3
# writes the two entries of this folder (spec-M0-e-03-S7.json, spec-M0-e-03-S8.json); the clause's fixed part is S6's own
import json, os
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(os.path.dirname(H)))
S6 = json.load(open(R + '/docs/validation/a05-contracts-spec-2026-11-13/rebased-2026-12-22/spec-M0-e-03-S6.json'))['session']
a, rest = S6.split(', opened on queue rows Q205', 1); rules = rest[rest.index("Each 'failing line' below"):rest.index('THIS ROUND: M0-e-03 S6')]
restarts = S6[S6.index('THE SCAN TESTS (J812)'):S6.index("Notes section 'Hardening round S6'")]
record = S6[S6.index('A NOTES RECORD'):]
REDS = ("THE HEAD'S DECLARED REDS (2026-12-22), should a run of yours reach them, notes never a failing line of yours: Q152 — six tests of packages/kernel/test/arr/bands (closing.test.ts ×2, dryrun.test.ts, hardening-s15.test.ts, restage.test.ts ×2); Q191 and Q206 — SEED-DEPENDENT, the same item's derived.test.ts (its 'line 9': 'straight lanes …', at some seeds 'bent lanes and slits …') and testkit's arr-bands/agreement-tilerings.test.ts; Q211 and Q212 — SEED-DEPENDENT, kernel/test/arr/booleans-buffers/buffer.test.ts's property over random chains and testkit's arr-booleans-buffers/agreement-buffer.test.ts's cap on insertChain's refusals; Q226 — SEED-DEPENDENT, kernel/test/insert/step3-5/bfuzz.test.ts's mandatory chains (the test's judge, not the router); J176 — bench/test/calibrate, host and timing (the owner's MacBook Air is the reference machine); bench/test/site/summary.test.ts's canary (J772 (7): no seat re-runs or edits a summary); Q202 — the seven 'later rungs' cases of packages/layout/test/enceinte/s5seeds.test.ts, at FULL strength only; Q229 — two tests at vitest's 5 000 ms default on a slow container, base and tree alike: packages/layout/test/growth/s5cd/growth.test.ts 'on a bent arterial at growthArea's spacing …' and packages/layout/test/siting/lattice.test.ts 'on flat ground away from the plaza each edge costs its length …'. A red outside this list is re-run alone at its seed, and on the round's base in a mirror, before it is charged to the round. ")
def session(tag, opened, this):
    s = a.replace('S6', tag.upper()) + ', ' + opened + ' ' + rules.replace("'Hardening round S6'", f"'Hardening round {tag.upper()}'") + this + REDS + restarts
    s += f"Notes section 'Hardening round {tag.upper()}' in plat/docs/build/checks/M0-e-03-notes.md; verdict plat/docs/build/checks/M0-e-03-{tag}.md; lanes build/M0-e-03-fix-{tag} / check/M0-e-03-close-{tag}; ledger ids the next free at build time. " + record
    return s
D = 'docs/validation/spec-e03-s7-2026-12-22/'
exec(open(H + '/lines.py').read())
for tag, frm, opened, this, lines in ROUNDS:
    json.dump({'id': 'M0-e-03', 'from': frm, 'round': tag.upper(), 'session': session(tag, opened, this), 'lines': lines}, open(f'{H}/spec-M0-e-03-{tag.upper()}.json', 'w'), ensure_ascii=False, indent=1)
    print(tag, [len(json.dumps(l)) for l in lines])
