export const meta = {
  name: 'session-batch',
  description: 'A batch of small edits across several items, on one session lane: one build seat, one independent check, at most two fixes',
  whenToUse: 'Many small, file-disjoint edits whose text is already written and refuted: one build and one check in place of a round per item. Never for a change of output or a new design.',
  phases: [{ title: 'Build' }, { title: 'Check' }, { title: 'Fix' }],
}
// args: { lane, brief, tree, base, scratch, near, buildNotes, checkNotes, workers, builder: { model, effort }, checker: { model, effort }, fromCheck }
//   lane      the session's lane, e.g. session/shape-rows-1 (tools/session/child-recipe.md, "A session batch")
//   brief     absolute path of the batch's brief: a table, one row an edit (item and note, file, the edit, the pin, the mutants that must be red), then provenance
//   tree      absolute path of the checkout the seats edit (its plat/ installed and built); base: an untouched copy of the same commit's plat/, made BEFORE the first edit
//   near      the test paths both seats run, one string; the wide run (RELATED) belongs to the landing's gate, once, on the merged tree
//   buildNotes / checkNotes   what this batch adds to the standing text; ledger ids are given there
//   fromCheck true when the build is already in the tree (a restart): the build seat only returns its report from disk (<scratch>/build-report.json)
const { lane, brief, tree, base, scratch, near } = args
for (const [k, v] of Object.entries({ lane, brief, tree, base, scratch, near })) if (!v) throw new Error(`args.${k} is missing`)
const W = args.workers || 3
const B = { model: 'opus', effort: 'high', ...(args.builder || {}) }
const C = { model: 'opus', effort: 'high', ...(args.checker || {}) }
const RULES = `
THE RULES (both seats; lane ${lane}). The tree is ${tree}/plat (installed and built); the untouched base is ${base}: never write into it. Every shell command starts with: export PATH=/root/.local/bin:/opt/node24/bin:$PATH ; and uses absolute paths, written out: never '..' after a glob or a variable, never 'rm', 'mv' or a '>' redirect on a glob or a bare variable (a command the safety check cannot resolve is held back until a person answers, and nobody does: J883). You run NO git command of any kind. You read only: ${tree}/plat/**, ${tree}/docs/ARCHITECTURE.md, and the brief ${brief}. You open, list or search NOTHING under research/, captures/, reference/, docs/calibration/, docs/design/, docs/digest-candidate/ or any other file of docs/validation/. Tests run with 'corepack pnpm exec vitest run <paths>' in ${tree}/plat, '--maxWorkers=${W}' at most; a run over ten minutes goes to the background with its log and its exit code in a file under ${scratch}/, and you wait for it. THE NEAR TESTS (${near}) run at full strength, split into jobs that do not depend on each other: 'bash ${tree}/tools/session/near.sh ${tree}/plat ${scratch}/near-<your seat and round> ${W} ${near}', in the background, started as soon as the tree stands (the check starts it FIRST and reads the edits meanwhile); it prints one line a red, leaves every job's log and report in that folder, and a second call after a restart does only what is missing. PLAT_FUZZ_COUNTS, if you ever set it, is a FILE PATH: give it one under ${scratch}/. A mutant is tried ONLY in a mirror: cp -a ${tree}/plat ${scratch}/mirror-<you> (no symbolic link of the mirror may point back into the tree or the base); the tree itself never holds a mutant. Never write in a record, a comment, a test or a message a word that the content scan lists, and never say that a word is a listed one: name such a hit by its check, file and line. A comment says what holds and why, never the story of the change.`
const BUILD = {
  type: 'object', additionalProperties: false, required: ['edits', 'tests', 'files_changed', 'deviations'],
  properties: {
    edits: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['n', 'done', 'what', 'pin_and_mutant'], properties: { n: { type: 'integer' }, done: { type: 'boolean' }, what: { type: 'string' }, pin_and_mutant: { type: 'string', description: 'the pin, its result on the code, each mutant and its red output line; or why there is none' } } } },
    tests: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['command', 'result'], properties: { command: { type: 'string' }, result: { type: 'string' } } } },
    files_changed: { type: 'array', items: { type: 'string' } },
    deviations: { type: 'string', description: 'where you left the brief and why; anything it has wrong; empty if nothing' },
  },
}
const VERDICT = {
  type: 'object', additionalProperties: false, required: ['verdict', 'failing_lines', 'evidence', 'notes'],
  properties: {
    verdict: { type: 'string', enum: ['pass', 'fail'] },
    failing_lines: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['edit', 'evidence', 'required_change'], properties: { edit: { type: 'integer' }, evidence: { type: 'string' }, required_change: { type: 'string' } } } },
    evidence: { type: 'array', items: { type: 'string' }, description: 'one entry per edit: what you ran and saw yourself' },
    notes: { type: 'string', description: 'findings that are not failing lines' },
  },
}
phase('Build')
const built = await agent(args.fromCheck
  ? `The batch of ${brief} is already built in ${tree}/plat. Do no work: read ${scratch}/build-report.json and return it as the structured report.`
  : `You are the BUILD seat of a batch of small edits. Read the brief ${brief} whole, then the sources and notes it names, then make every edit of its table in ${tree}/plat. ${RULES}
Where the brief's words and the code disagree (a line, a title, a name), do what the edit is for and say so under deviations; an edit the code makes impossible or wrong is left undone and reported, never bent. The provenance rows the brief names (plat/CLEAN-ROOM.md, plat/docs/build/choices.md) follow the columns and the tone of the files' last rows, their ids the next free ones.
${args.buildNotes || ''}
Then, in ${tree}/plat: corepack pnpm lint; corepack pnpm build; the near tests by near.sh. For each pin show it green on the code and red under each of its mutants in your mirror, with the output line. A red you meet is run again on a copy of the base before you blame your edit. Write the same report as JSON to ${scratch}/build-report.json, then return it.`,
{ label: 'build', phase: 'Build', schema: BUILD, ...(args.fromCheck ? { model: 'sonnet', effort: 'low' } : B) })
if (!built) return { lane, error: 'the build seat returned nothing' }
let verdict = null
let last = built
for (let round = 1; round <= 3; round++) {
  verdict = await agent(`You are the INDEPENDENT CHECK of a batch of small edits; you did not build it. ${RULES}
The brief is ${brief}. Compare with 'diff -rq --exclude=node_modules --exclude=dist --exclude=.tsbuildinfo ${base} ${tree}/plat' and then file by file. Judge, with your own runs and not the builder's word:
1. Each edit does what the brief asks, whole, and nothing else changed (a file outside the brief's table and its provenance rows is a failing line, unless the edit cannot be done without it and the builder said so).
2. Every pin is green on the code and RED under each of its mutants, in a mirror of your own. Then try to defeat each pin: another way to break the promise that the pin does not see (a failing line only if the brief's promise is not held, else a note).
3. Nothing moves that the brief does not declare: no exported name, no digest, golden or stage output, no refusal; and every new text is TRUE (read the code and the cited choices rows yourself).
4. The gates, run by you: corepack pnpm lint; corepack pnpm build; the near tests by near.sh. Logs under ${scratch}/check-${round}/.
${args.checkNotes || ''}
A red of the base is not the batch's: run it on a copy of the base first. Fail only for a line that is wrong, incomplete or unpinned as the brief asks; style is a note.
${round > 1 ? `This is check ${round}: the earlier failing lines were ${JSON.stringify(verdict && verdict.failing_lines)} and the fixer reports ${JSON.stringify(last).slice(0, 7000)}` : `The builder reports (claims to test, not facts): ${JSON.stringify(built).slice(0, 11000)}`}`,
  { label: `check-${round}`, phase: 'Check', schema: VERDICT, ...(round === 1 ? C : { model: C.model, effort: 'medium' }) })
  if (!verdict) return { lane, built, error: 'the check returned nothing', round }
  if (verdict.verdict === 'pass') return { lane, built, last, verdict, rounds: round }
  if (round === 3) break
  last = await agent(`You FIX a batch of small edits after its independent check failed it. ${RULES}
The brief: ${brief}. The failing lines, each to be closed exactly: ${JSON.stringify(verdict.failing_lines)}. The checker's notes (fix one only when it is a one-line improvement inside the batch's files): ${verdict.notes}
Re-run the pins and mutants you touch, then only the gates your change can reach (a change of text alone: lint and the tests that read the file). Return the structured report for the whole batch as it now stands.`,
  { label: `fix-${round}`, phase: 'Fix', schema: BUILD, ...B })
  if (!last) return { lane, built, verdict, error: 'the fix seat returned nothing', round }
}
return { lane, built, last, verdict, rounds: 3 }
