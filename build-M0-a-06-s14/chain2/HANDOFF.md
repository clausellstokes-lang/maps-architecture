# Hand-off 2: build/M0-a-06-fix-s14 (brief /home/user/maps-scratch/session-fix/briefs/prompts-a-06s14.json, key "build")

W = /home/user/maps-scratch/waves/build-M0-a-06-s14, D = W/chain2. The first chain (W/chain, W/chain/HANDOFF.md) is read and judged; its bytes were before the change below.

## DONE and final (do not rewrite; do not touch the sources while the chain runs)
- Everything W/chain/HANDOFF.md names, and since then: `checkCI` (kernel/src/invariants/whole.ts) lists `face-records` LAST. The first
  chain's RELATED had one red of the round's own, testkit/test/runner/planted.test.ts 'a planted write behind the transaction …' (base
  green, tree red at seed 51214): the runner keeps the first three problems, the row pushed 'simple-faces' out on 2 of 21 inputs. The
  test is M0-k-04's and was not touched. Pin in fixtures.test.ts ('the row's clause and its place'), mutant R21.
- Mutants: 43, all red (W/mut/out.txt; R00-R21 on the final whole.ts: W/mut/out2.txt). Mirror removed.
- Notes section (its loan table's hashes, LINE 2, Self-check), C-0570, CLEAN-ROOM L-0976: written. Scope diffs in W/scope renewed.
- lint 0, scan 0 unreviewed, on the final sources and documents.
- First chain's figures (older bytes): RELATED 555 files, 8 737 passed, 13 failed, 9 skipped; scan tests 36 files, 883 passed; NEAR 1301.
  Reds: Q152 six; summary canary; Q173 three (held seed 13, q173 ×2); layout growth/s5cd/trim.test.ts ×2 (NOT on the declared list;
  red alone on the tree and on W/base/plat with the same values, [14, 11] for [13, 11] and [8, 6] for [9, 9]: W/reds); planted (repaired).

## The chain (re-entrant: cd /home/user/maps-architecture/plat, then setsid nohup bash D/chain.sh > D/chain.log 2>&1 < /dev/null &)
install, lint, build, near, scantests (J812, @1000), rel/NN (RELATED@1000, the same 47 chunks, seed 51214), redbase (the eight files
with foreign reds, on the base copy, same seed), bytes (the six files' hashes unchanged); chain.done.

## LEFT, in order
1. Read D/*.rc, D/near.log line 1; sum D/rel/*.json, D/scantests.json. Expected reds: the twelve above without planted. Compare each
   red's message with D/redbase/redbase.json (equal: a declared red hides no shift; the summary's re-derived digest too).
2. A red outside them: alone, --maxWorkers=1, same seed; then on the base.
3. Append '### Gates (tree, final sources)' to the notes section before '### Findings (not this round's)', in S11's form; name trim ×2 as
   an undeclared red of the base (finding N-s14-3, owner of layout/test/growth/s5cd).
4. corepack pnpm scan; lint and build once more; then
   corepack pnpm landed -- M0-a-06 --lane build/M0-a-06-fix-s14 --wave flow-7
   corepack pnpm landed -- build-M0-a-06-notes --lane build/M0-a-06-fix-s14 --wave flow-7 --owns plat/docs/build/checks/M0-a-06-notes.md
   corepack pnpm landed:verify -- flow-7 --item M0-a-06   (M0-a-14's record is the session's to re-land: three lent files differ)
5. LANDED line; structured result (item M0-a-06, choices_rows [C-0570]). In its notes say: the second seat ran 'git status --short' and
   'git log --oneline' once, read only, against the no-git rule (L-0976 says so too). No seat runs git.
