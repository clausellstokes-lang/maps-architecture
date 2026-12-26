#!/usr/bin/env python3
"""Compose one hardening-round entry for workflows/lane-prompts/session-fix-cloud/specs.json (J820).

usage: compose_entry.py <round.json> [--append] [--out FILE]
  round.json: {"id": "M0-c-03", "tag": "s5", "rows": "<on what the round was opened>", "this": "<what this round is, its owns, what is not its>",
               "scan": "packages/layout/test" (a tests folder whose source scans every seat runs), "lines": [{line, evidence, required_change}]}
Prints the entry (or writes it with --out; --append adds it to specs.json, refusing an id + round that is already there). The standing text — the
rules (1) – (7), the closing checker's duties, the head's declared reds, the scan tests, the restarts — lives HERE and nowhere else for new
entries: when a declared red leaves the head, change REDS once."""
import argparse
import json

SPECS = '/home/user/maps-architecture/workflows/lane-prompts/session-fix-cloud/specs.json'

OPEN = ("This round was opened by the SESSION as {id}'s HARDENING ROUND {TAG} (J237 (2): the M0 hardening phase's fix rounds, batched per owning item; J238: M0 is the bedrock — the default for an M0 "
        "row is FIX with an exact precaution and a pin; J567: the bar is an independent closing check's PASS on the evidence), {rows} Each 'failing line' below is one such row — an open queue row routed to "
        "this item (docs/M0-FIX-QUEUE.md) or a row the item's latest closing check wrote into its notes file; its evidence names the SOURCE you MUST read whole before fixing; the fix shape and the pin are "
        "the session's reading, binding unless the source or the code shows it wrong — then say so in your notes and do what the finding needs. ")

RULES = ("THE RULES OF A HARDENING ROUND: (1) inside the item's owns and nowhere else — a row that needs another item's file is REPORTED, not built; (2) every row gets a PIN (a test that is red without the "
         "fix; your mutant table shows each pin killing its mutant) unless the row is comment-only or asks for a choices row — then the text is the deliverable; (3) BEHAVIOUR: a hardening fix may move output "
         "where a defect is fixed — a DECLARED shift, stated in your choices row with the before and after (digests and goldens re-recorded in the same round, named), never silent; where a row offers "
         "alternatives, take the one the design's text supports and say which; a change of an operation's or stage's CONTRACT (its design-level behaviour, a record or file format, an exported API) is NOT "
         "yours — report it as a note for the session's ruling and leave the row at REPORTED; (4) J264 / N-58: the refusal census of the item's registered families before and after the round, never rising (a "
         "row whose fix makes a lawful input succeed lowers it and says so); (5) API frozen (J263 Q1): no export of a folder index or the barrel added, removed or renamed unless a row explicitly asks for one "
         "— then the index change is the row's and stated; message texts pinned verbatim where a row changes one (J263 Q6); (6) the gates, NEAR and RELATED@1000 as the brief above says, at the worker count "
         "tools/test_budget.py prints before each run (J819: 3 in a container that runs one lane; it replaces 'W=1'); (7) the item's notes file gains a section 'Hardening round {TAG}' with the row-by-row "
         "outcome (fixed / pinned / reported, each with its evidence and mutant), and the round's choices row names every row it closes. The CLOSING CHECKER confirms every row's outcome with its own evidence "
         "(re-reading the source note or queue row), re-kills every pin's mutant, re-measures the refusal census, and judges new findings by the blocker rule only; a row left REPORTED with a stated contract "
         "reason is not a failing line; (8) THE CLEAN ROOM (J676 (2), J825): a file under docs/validation/ that THIS ENTRY names is the managing seat's own diagnosis or measurement of plat/, handed to you by the brief: you may "
         "open that file, and your CLEAN-ROOM row says so. Where the entry names a FOLDER, every file of it may be opened; where it names files, the folder's names may be listed and the other files stay shut (J871). Nothing else under docs/validation/, "
         "docs/calibration/, docs/design/ or docs/digest-candidate/ is opened, listed or searched. A CHECKER who finds a reading beyond this rule reports it to the managing seat as a question about the row, with its verdict on every line of code given in full: it is no failing line of the round unless the file "
         "held research, capture or reference data (J825 (3), J871). Each line is whole without "
         "the file: a seat that leaves it closed is right too; (9) THE CONTENT SCAN (J844): when the base holds plat/docs/build/summaries/M0-k-07.json, each seat runs `corepack pnpm scan` in plat/ before it lands (ten seconds) and rewords "
         "what its OWN text adds until the scan ends with 0 unreviewed; it never edits packages/testkit/baselines/denylist-allow.json (a hit it holds to be ours is reported with its check, file and line, never with the matched text). On an older base the scan is not run: the managing seat reads the merged tree at the landing. ")

REDS = ("THE HEAD'S DECLARED REDS (2026-12-22), should a run of yours reach them, notes never a failing line of yours: Q152 — six tests of packages/kernel/test/arr/bands (closing.test.ts ×2, dryrun.test.ts, "
        "hardening-s15.test.ts, restage.test.ts ×2); Q191 — SEED-DEPENDENT, the same item's derived.test.ts 'bent lanes and slits …' at FULL strength at seeds 2 and 4 (the session's batch 3 is its fix); Q282 — SEED-DEPENDENT, testkit's "
        "arr-bands/agreement-corridor.test.ts 'the built blocks and the bands, by attraction' (seed 20261223, full strength) and 'a dead-end spine on a spine-less boundary' (seed 177365909; M0-a-09 S23 is their fix); on a base older than f5edbc58 also derived.test.ts 'straight lanes …' and testkit's arr-bands/agreement-tilerings.test.ts; on a base older than e7a78d2d also two seed-dependent tests of M0-a-08's (kernel's arr/booleans-buffers/buffer.test.ts, testkit's "
        "arr-booleans-buffers/agreement-buffer.test.ts: Q211 and Q212, fixed by its round S6); on a base older than c9993a748 also Q226 — SEED-DEPENDENT, kernel/test/insert/step3-5/bfuzz.test.ts's mandatory chains (the test's judge, not the router; fixed by M0-a-05 S18); on a base older than 217a6779f also Q263 — SEED-DEPENDENT, kernel/test/warp/bfuzz.test.ts's 'random fields over random arrangements' (seed 1797976715; fixed by M0-a-13 S4); J176 — the "
        "reference-machine tests of bench/test/calibrate, host and timing; bench/test/site/summary.test.ts's canary (J772 (7): no seat re-runs or edits a summary); Q296 — two trims of named river towns "
        "(packages/layout/test/growth/s5cd/trim.test.ts, 'the trim on the runs the closing check met', two cases); Q295 — packages/kernel/test/arr/bands/derived.test.ts, "
        "'straight lanes on B-FUZZ's chord networks' at PLAT_FUZZ_SEED 40507, full strength (M0-a-09 S23 is its fix); "
        "Q332 — the same folder's ladderfuzz.test.ts, 'main ladder at seed 20261112' at FULL strength alone (one network of 10 000; M0-a-05 S22 LINE 4 is its fix); on a tree that holds c9993a748 or wip/kernel-base without 2f2502071 also ladder.test.ts ×3, ladderfuzz.test.ts ×2 (4 at full strength) and derived.test.ts at seed 279049297 there (old counts); "
        "Q211's old case — packages/kernel/test/arr/booleans-buffers/buffer.test.ts 'Q211: the chain the scratch overlay finds no route on …' on every tree with M0-a-05 S18 (c9993a748): it expects a refusal that S18 cured; Q346 — packages/testkit/test/kernel/arr-booleans-buffers/agreement-buffer.test.ts at PLAT_FUZZ_SEED=1798215468 with 1 000 runs on the same trees; Q329 — packages/kernel/test/arr/bands/bfuzz.test.ts at PLAT_FUZZ_SEED=3 there (one refusal over its cap); "
        "Q229 — THREE TESTS THAT STAND AT VITEST'S 5 000 ms DEFAULT on a slow container, base and tree alike: packages/kernel/test/facade/stubs.test.ts 'every notBuilt … is a refused row's site …', packages/layout/test/growth/s5cd/growth.test.ts 'on a bent arterial at growthArea's spacing …' and packages/layout/test/siting/lattice.test.ts 'on flat ground away from the plaza each edge costs its length …' (the session's batch 3 and M0-c-05 S9 give them limits of their own). A red "
        "outside this list is re-run alone at its seed, and on the round's base in a mirror, before it is charged to the round. ")

SCAN = ("THE SCAN TESTS (J812): `vitest related` cannot see a test that READS sources from disk (a type-checked scan, a census of a package's files) — so, besides NEAR and RELATED@1000, every seat of this "
        "round runs every test file of {scan} that reads sources from disk (`grep -rlE 'createProgram|readdirSync|readFileSync' --include='*.test.ts' {scan}`) at PLAT_FUZZ_RUNS=1000 in one run, its log and "
        "exit code in the chain; a red there that this round causes or leaves is a failing line, never a note. ")

RESTARTS = ("THE RESTARTS (J810; a fact of this platform: a container restarts every two to eight hours, whether or not background tasks are live; /home/user/maps-scratch survives, every process dies, /tmp does "
            "not survive): WHAT IS FINISHED STAYS FINISHED — every part of an earlier chain whose log and exit code are on disk under /home/user/maps-scratch/waves/ is READ, never run again; every run over ten "
            "minutes is a STEP OF A RE-ENTRANT CHAIN there — its log and its exit-code file beside it, for a run of many parts ONE EXIT-CODE FILE PER PART, no part longer than about thirty minutes; RELATED@1000 IN "
            "CHUNKS — collect RELATED's own file list once (`vitest related --run` with the JSON reporter and a test-name filter that matches nothing, e.g. -t '^__no_such_test__$'), split it by 12 files, run each "
            "chunk with `vitest run --passWithNoTests` at PLAT_FUZZ_RUNS=1000 under ONE recorded PLAT_FUZZ_SEED, each chunk's JSON report and exit code beside it, the totals summed from the JSON reports; each "
            "mutant its own exit-code file; a census of derivations is a store with one record per derivation, written as each finishes; a strength-gated file at full strength runs cell by cell (its own `-t`), "
            "never whole. NEAR of more than ten minutes: `bash tools/session/near.sh <plat dir> <out dir> <processes> <test paths>` (from the checkout's root; full strength unless PLAT_FUZZ_RUNS is set) does all of "
            "this — the two files that derive whole cities by cell, the others in chunks, several at a time, resumable, one line a red. ")

NAMES = ("Notes section 'Hardening round {TAG}' in plat/docs/build/checks/{id}-notes.md; verdict plat/docs/build/checks/{id}-{tag}.md; lanes build/{id}-fix-{tag} / check/{id}-close-{tag}; ledger ids the "
         "next free at build time. A NOTES RECORD (build-{id}-notes, check-{id}-notes) is re-landed with EVERY path the record of that name already owns — read its `owns` first —, never the notes file alone "
         "(J826: three such records own evidence files beside the notes, and a re-landing with the notes file alone leaves them unattributed).")


def entry(r):
    tag = r['tag'].lower()
    k = {'id': r['id'], 'tag': tag, 'TAG': tag.upper(), 'rows': r['rows'].strip(), 'scan': r['scan']}
    s = OPEN.format(**k) + RULES.format(**k) + r['this'].strip() + ' ' + REDS + SCAN.format(**k) + RESTARTS + NAMES.format(**k)
    for l in r['lines']:
        assert set(l) == {'line', 'evidence', 'required_change'}, set(l)
    return {'id': r['id'], 'from': int(tag[1:]), 'round': tag.upper(), 'session': s, 'lines': r['lines']}


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('round')
    ap.add_argument('--append', action='store_true')
    ap.add_argument('--out', default='')
    a = ap.parse_args()
    e = entry(json.load(open(a.round, encoding='utf-8')))
    if a.append:
        raw = open(SPECS, encoding='utf-8').read()
        d = json.loads(raw)
        assert not any((x['id'], x['round']) == (e['id'], e['round']) for x in d['rounds']), 'already in specs.json'
        d['rounds'].append(e)
        open(SPECS, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1) + ('\n' if raw.endswith('\n') else ''))
        print(f"appended {e['id']} {e['round']}: {len(e['lines'])} lines, session {len(e['session'])} characters; rounds {len(d['rounds'])}")
    else:
        t = json.dumps(e, ensure_ascii=False, indent=1) + '\n'
        open(a.out, 'w', encoding='utf-8').write(t) if a.out else print(t)
