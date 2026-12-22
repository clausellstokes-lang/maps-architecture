"""Writes batch-1.md (launch-batch.md's form) from the five round files of part 1: one row a line, nothing re-worded."""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)); FILES = ['a15-s3', 'a02-s5', 'a16-s5', 'a14-s5', 'a04-s9']
WHERE = {('M0-a-15', 1): 'src/io/decode.ts; test/io/corrupt.test.ts', ('M0-a-15', 2): 'test/io/roundtrip.test.ts',
 ('M0-a-02', 1): 'src/arena/resolve.ts; test/arena/resolve.test.ts', ('M0-a-02', 2): 'test/arena/registry-version.test.ts',
 ('M0-a-02', 3): 'test/arena/support.ts, support.test.ts', ('M0-a-02', 4): 'src/arena/debug.ts; a new file in test/arena/',
 ('M0-a-16', 1): 'src/facade/stamp.ts; test/facade/stamps.test.ts', ('M0-a-16', 2): 'test/facade/stubs.test.ts',
 ('M0-a-14', 1): 'src/invariants/whole.ts, rows.ts; test/invariants/fixtures.test.ts', ('M0-a-04', 1): 'src/insert/splitThrough.ts; test/insert/step1-2/splitThrough.test.ts'}
cell = lambda s: re.sub(r'\s+', ' ', s).strip().replace('|', '\\|')
rows, ev = [], []; n = 0
# a batch seat opens the brief, plat/ and the design alone: every sentence that points into docs/validation goes, the fixtures stand in the head
strip = lambda t: re.sub(r" \(docs/validation/spec-a06[^)]*\)", "", re.sub(r" The session's prototype[^:]*: docs/validation/\S+?(\.txt\.|\.diff\.|\.diff;( a seat may open it\.)?)", "", re.sub(r"\(docs/validation/spec-a06[^)]*README\.md, part 1\), ", "", t)))
for f in FILES:
    d = json.load(open(f'{H}/round-{f}.json'))
    for i, l in enumerate(d['lines'], 1):
        n += 1; rc = l['required_change']
        p = re.search(r'PINS? ?\(|PINS?, |PINS?: |PINS? AND|PIN \(', rc); m = re.search(r'MUTANTS? THAT MUST DIE', rc)
        a = min(p.start() if p else len(rc), m.start() if m else len(rc))
        edit, pin = rc[:a], (rc[p.start():m.start()] if p else '(the edit is the pin)')
        note = re.sub(r'^LINE \d+ — ', '', l['line'])
        rows.append(f"| {n} | {d['id']} {d['tag'].upper()}, line {i} | {WHERE[(d['id'], i)]} | {cell(note)} **THE EDIT:** {cell(edit)} | {cell(pin)} | {cell(rc[m.start():])} |")
        ev.append(f"**{n}.** {strip(l['evidence']).strip()}\n")
head = open(f'{H}/batch-1-head.md').read()
open(f'{H}/batch-1.md', 'w').write(head.replace('@@ROWS@@', '\n'.join(rows)).replace('@@EVIDENCE@@', '\n'.join(ev)))
print(n, 'rows', os.path.getsize(f'{H}/batch-1.md'))
