#!/usr/bin/env python3
# Writes M1.md and choices-M1.md beside M1-index.json. The tables of sections 1, 3, 4, 5, 6, 7, 8, 10 and 11, the figures, the
# longest chain ({{CHAINIDS}}) and every wave number written as {{w:<item id>}} are printed from the JSON.
# After an edit of the plan, in this order: tools/sync_index.py (copies the five shared fields of the index into the work files),
# tools/validate.py --full, tools/edges.py (a file is read whose writer does not come first), tools/merge_work.py, this file.
import json, math, os, re, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import choices, prose
D = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
ix = json.load(open(D + 'M1-index.json'))
items = ix['items']; ids = {i['id']: i for i in items}
s = lambda x: x.replace('M1-', '')
esc = lambda t: t.replace('|', '\\|')

# ---- choices ----
rows = [f'# The choices of M1 (planning seat, 2026-12-22; the review of 2026-12-23 added M1-C-{choices.REVIEW_FROM:04d} to M1-C-{len(choices.C):04d} and changed earlier rows)', '',
        '*One row per place where the design is open or says two things. The design is a reference, not a contract: each row decides and adds no design. OWNER rows touch the owner\'s words, what the owner will see, or money; the managing seat decides them as recommended, and the owner is told and may overturn any (J854). Sections are cited by number; nothing is quoted. An item\'s seat appends its own rows after these, from the next free id; a rebuild of this file keeps them (M1.md section 7, rule 12).*', '',
        '| id | date | item | design section | choice | reason | the test that holds it |', '|---|---|---|---|---|---|---|']
CID = {}
for n, (item, sec, choice, reason, test) in enumerate(choices.C, 1):
    cid = f'M1-C-{n:04d}'; CID[n] = cid
    rows.append(f"| {cid} | {'2026-12-23' if n >= choices.REVIEW_FROM else '2026-12-22'} | {esc(item)} | {esc(sec)} | {esc(choice)} | {esc(reason)} | {esc(test)} |")
# rows a build seat appended after the planning rows are kept: a rebuild never drops them
kept = []
if os.path.exists(D + 'choices-M1.md'):
    for line in open(D + 'choices-M1.md'):
        m = re.match(r'\| M1-C-(\d{4}) \|', line)
        if m and int(m.group(1)) > len(choices.C): kept.append(line.rstrip('\n'))
open(D + 'choices-M1.md', 'w').write('\n'.join(rows + kept) + '\n')

# ---- generated tables ----
def carries(i):
    parts = []
    if i['clauses']: parts.append('c ' + ', '.join(map(str, i['clauses'])))
    if i['handdowns']: parts.append('H ' + ', '.join(h[2:] for h in i['handdowns']))
    if i['compounding']: parts.append('CM ' + ', '.join(h[3:] for h in i['compounding']))
    if i['gaps']: parts.append('GAP ' + ', '.join(h[4:] for h in i['gaps']))
    if i['shares']: parts.append(', '.join(i['shares']))
    if i['bars']: parts.append(', '.join(i['bars']))
    return '; '.join(parts)

W = collections.defaultdict(list)
for i in items: W[i['wave']].append(i)
index = []
for w in sorted(W):
    index += ['', f'### Wave {w} ({len(W[w])} items, {sum(i["hours"] for i in W[w]):g} h)', '',
              '| id | what it is | package | group | kind | h | depends on | out | carries |', '|---|---|---|---|---|---|---|---|---|']
    for i in W[w]:
        flags = ('moves' if i['movesOutput'] else '') + (' WAITS' if i['waitsFor'] else '') + (' FIRST PICTURE' if i.get('firstPicture') else '')
        index.append(f"| {i['id']} | {esc(i['title'])} | {esc(i['package'])} | {i['group']} | {i['kind']} | {i['hours']:g} | {', '.join(s(d) for d in i['dependsOn']) if len(i['dependsOn']) < 14 else str(len(i['dependsOn'])) + ' items (see the JSON)'} | {flags.strip()} | {esc(carries(i))} |")
INDEX = '\n'.join(index)

wave = ['| wave | items | hours | rounds at twenty seats | what it gives |', '|---|---|---|---|---|']
rounds = 0
for w in sorted(W):
    r = math.ceil(len(W[w]) / 20); rounds += r
    wave.append(f"| {w} | {len(W[w])} | {sum(i['hours'] for i in W[w]):g} | {r} | {esc(ix['waves'][str(w)])} |")
WAVES = '\n'.join(wave)

con = ['| contract | lands in | boundary (writer -> readers) | names it fixes |', '|---|---|---|---|']
for c in ix['contracts']:
    con.append(f"| {c['name']} | {c['item']} (wave {ids[c['item']]['wave']}) | {esc(c['boundary'])} | {', '.join(c['types'])} |")
CONTRACTS = '\n'.join(con)

waits = ['| item | wave | waits for | what can be done before | what it holds up |', '|---|---|---|---|---|']
anc = {}
def up(i):
    if i not in anc:
        a = set()
        for d in ids[i]['dependsOn']: a |= {d} | up(d)
        anc[i] = a
    return anc[i]
g = ix['firstGolden']; up(g)
for i in items:
    if i['waitsFor']:
        before = prose.BEFORE.get(i['id'], 'the code and its tests on fixtures')
        holds = 'the first golden' if i['id'] == g or i['id'] in anc[g] else 'the exit record only'   # the golden's own wait counts
        waits.append(f"| {i['id']} | {i['wave']} | {esc('; '.join(i['waitsFor']))} | {before} | {holds} |")
WAITS = '\n'.join(waits)

# batches: one check for several small items (field `batch`; section 7, rule 15)
bat = collections.OrderedDict()
for i in items:
    if i.get('batch'): bat.setdefault(i['batch'], []).append(i)
BATCHES = '\n'.join(['| batch | wave | items | hours | how it is written and checked |', '|---|---|---|---|---|'] + [
    f"| {b.split(': ')[0]} | {', '.join(map(str, sorted({i['wave'] for i in l})))} | {', '.join(i['id'] for i in l)} | {sum(i['hours'] for i in l):g} | {b.split(': ', 1)[1]} |"
    for b, l in sorted(bat.items(), key=lambda t: min(i['wave'] for i in t[1]))])

# module folders per package
mods = collections.defaultdict(list); benchm = []; parts = collections.defaultdict(dict)
for i in items:
    for p in i['owns']:
        m = re.match(r'plat/packages/(\w+)/src/([\w\-]+)/$', p)
        if m: mods[m.group(1)].append((m.group(2), i['id']))
        m = re.match(r'plat/bench/src/([\w\-]+)/$', p)
        if m: benchm.append((m.group(1), i['id']))
        m = re.match(r'plat/packages/(\w+)/src/([\w\-]+)/(.+)$', p)   # a folder owned file by file
        if m: parts[m.group(1)].setdefault(m.group(2), []).append((m.group(3), i['id']))
for pkg in parts:
    for folder, files in parts[pkg].items():
        if folder in dict(mods[pkg]): continue
        first = dict(files).get('index.ts')
        if first is None: continue
        rest = sorted({o for f, o in files if o != first}, key=lambda o: [x['id'] for x in items].index(o))
        mods[pkg].append((folder, first + ''.join('; files of ' + s(o) for o in rest)))
PL = '/home/user/maps-architecture/plat/'
def newmods(pkg):
    ex = set(os.listdir(PL + f'packages/{pkg}/src')) if os.path.isdir(PL + f'packages/{pkg}/src') else set()
    return [(m, o) for m, o in mods[pkg] if m not in ex]
MOD = ['| package | new module folders, each created with an empty index.ts and exported from the barrel (owner) |', '|---|---|']
for pkg in ['kernel', 'model', 'tables', 'site', 'content', 'layout', 'plots', 'labels', 'render', 'export', 'port', 'api', 'app', 'docs', 'testkit']:
    MOD.append(f"| @plat/{pkg} | {', '.join(f'{m} ({s(o)})' for m, o in newmods(pkg))} |")
exb = set(os.listdir(PL + 'bench/src'))
MOD.append(f"| @plat/bench | {', '.join(f'{m} ({s(o)})' for m, o in benchm if m not in exb)} |")
MODS = '\n'.join(MOD)

# figures
memo = {}
def ch(a):
    if a not in memo: memo[a] = max([ch(d) for d in ids[a]['dependsOn']] + [0]) + ids[a]['hours']
    return memo[a]
CHAINH = max(ch(i['id']) for i in items)
pmemo = {}
def chp(a):   # the validator's own walk, so the chain printed here is the chain it prints
    if a not in pmemo:
        best = max((chp(d) for d in ids[a]['dependsOn']), key=lambda t: t[0], default=(0, []))
        pmemo[a] = (best[0] + ids[a]['hours'], best[1] + [a])
    return pmemo[a]
CHAINIDS = max((chp(i['id']) for i in items), key=lambda t: t[0])[1]
GOLDWAITS = [i['id'] for i in items if i['waitsFor'] and (i['id'] == g or i['id'] in anc[g])]
WAITING = {i['id'] for i in items if i['waitsFor']}
NEVER = [i for i in ids if i not in WAITING and not up(i) & WAITING]   # items that no wait from outside the project ever holds up
PIC = [i['id'] for i in items if i.get('firstPicture')][0]; up(PIC)
H = sum(i['hours'] for i in items)
bygroup = collections.Counter(); hbygroup = collections.Counter()
for i in items: bygroup[i['group']] += 1; hbygroup[i['group']] += i['hours']
GROUPS = '\n'.join(['| group | items | hours | what |', '|---|---|---|---|'] + [f"| {gname} | {bygroup[gname]} | {hbygroup[gname]:g} | {esc(what)} |" for gname, what in ix['groups'].items()])
def hsum(pred): return sum(i['hours'] for i in items if pred(i))
sp = lambda n: f'{n:,.0f}'.replace(',', ' ')
# measured on M0 (docs/lane-events.log, 62 items, 377 estimated hours; review of 2026-12-23, A4-03): lane hours for each hour of the
# estimate, for the first loops, with a joint check for each group, and with every later round; and what one later round took
R1, R2, R3, LATER, LANES = (1.11, 1.33), (1.81, 2.10), (5.8, 6.9), 5.2, 5.7
def lane(r, to): return ' to '.join(sp(round(H * x / to) * to) for x in r)
def weeks(r, to): return ' to '.join(f'{round(H * x / 40 / to) * to:g}' for x in r)
HROUNDS = len({c for i in items for c in i['compounding']} - {'CM-27'})   # CM-27 gets no round of its own (section 7, rule 2)
NOTEB = sum(len({p for i in W[w] for p in re.findall(r'@plat/\w+', i['package'])}) for w in W if w >= 3)   # section 7, rule 14
fig = dict(
    N=len(items), H=sp(H), PW=f'{H / 40:.1f}', NW=len(W), ROUNDS=rounds,
    CONTENT=f"{hsum(lambda i: i['kind'] == 'content'):g}", APP=f"{hsum(lambda i: i['id'].startswith('M1-app')) + 6:g}",
    PORT=f"{hsum(lambda i: i['id'].startswith('M1-port') or i['id'] == 'M1-cre-01'):g}",
    RIG=f"{hsum(lambda i: re.match(r'M1-rig-(0[1-9]|10|12)$', i['id']) is not None):g}",
    APIPASS=f"{hsum(lambda i: i['id'] in ('M1-kern-01', 'M1-kern-02', 'M1-kern-03', 'M1-con-04', 'M1-id-01', 'M1-net-06', 'M1-reg-01')):g}",
    HARD=f"{hsum(lambda i: i['kind'] == 'hardening'):g}", TIMING=f"{hsum(lambda i: i['kind'] == 'timing'):g}",
    BARS=f"{hsum(lambda i: i['kind'] == 'bars'):g}", NMOVES=sum(1 for i in items if i['movesOutput']),
    NWAIT=sum(1 for i in items if i['waitsFor']), NCM=sum(1 for i in items if i['compounding']),
    NVIS=sum(1 for i in items if i['visible']), NRULED=len(ix['ruledOut']),
    MINN=math.ceil(H / 8), CHAIN=f'{CHAINH:g}',
    PICW=[i['wave'] for i in items if i.get('firstPicture')][0], PICH=f"{ch([i['id'] for i in items if i.get('firstPicture')][0]):g}",
    GOLDW=ids[g]['wave'], GOLDH=f'{ch(g):g}',
    NCONTENT=sum(1 for i in items if i['kind'] == 'content'),
    CSCAF=[CID[n] for n, r in enumerate(choices.C, 1) if r[0] == 'M1-scaf-01'][0],
    C125=f'{H * 1.25 / 40:.1f}', C145=f'{H * 1.45 / 40:.1f}', C155=f'{H * 1.55 / 40:.1f}',
    L1=lane(R1, 10), P1=weeks(R1, 1), L2=lane(R2, 10), P2=weeks(R2, 1), L3=lane(R3, 100), P3=weeks(R3, 10),
    R1='1.11 to 1.33', R2='1.81 to 2.10', R3='5.8 to 6.9', CAL=' to '.join(f'{round(H * x / LANES / 10) * 10:g}' for x in R1),
    HROUNDS=HROUNDS, HR1=f'{HROUNDS * LATER:.0f}', HR2=f'{2 * HROUNDS * LATER:.0f}', NOTEB=NOTEB, NOTEH=f'{NOTEB * LATER:.0f}',
    NBATCHED=sum(map(len, bat.values())), NBATCHES=len(bat), NNEVER=len(NEVER), EARLYH=f"{ch('M1-pic-00'):g}",
    CHAINIDS=' > '.join(CHAINIDS), NCHAIN=len(CHAINIDS), NGOLDWAITS=len(GOLDWAITS), NBEFOREPIC=len(anc[PIC]),
    NBEFOREGOLD=len(anc[g]), NAFTERGOLD=len(items) - len(anc[g]) - 1,
    NTAKES=sum(len(i.get('takesOver', [])) for i in items), NRESTATES=sum(1 for i in items if i.get('restates')),
    NCON=sum(1 for i in items if i['kind'] == 'contract'),
)
VIS = ['| wave | item | what it adds to what the owner sees |', '|---|---|---|']
for i in sorted(items, key=lambda i: i['wave']):
    if i['visible']: VIS.append(f"| {i['wave']} | {i['id']} | {esc(i['visible'])} |")
VISIBLE = '\n'.join(VIS)
RUL = ['| what | where it goes, and why |', '|---|---|'] + [f'| {k} | {esc(v)} |' for k, v in ix['ruledOut'].items()]
RULED = '\n'.join(RUL)
OWN = ['| choice | design section | decision and recommendation |', '|---|---|---|']
REST = ['| choice | item | decision |', '|---|---|---|']
for n, (item, sec, choice, reason, test) in enumerate(choices.C, 1):
    if choice.startswith('OWNER'):
        OWN.append(f'| {CID[n]} | {esc(sec)} | {esc(choice)} {esc(reason)} |')
    else:
        REST.append(f'| {CID[n]} | {esc(item)} | {esc(choice)} |')
text = prose.TEXT
for k, v in dict(INDEX=INDEX, WAVES=WAVES, CONTRACTS=CONTRACTS, WAITS=WAITS, BATCHES=BATCHES, MODS=MODS, GROUPS=GROUPS, VISIBLE=VISIBLE, RULED=RULED,
                 OWNER='\n'.join(OWN), REST='\n'.join(REST)).items():
    text = text.replace('{{' + k + '}}', v)
for k, v in fig.items():
    text = text.replace('{{' + k + '}}', str(v))
text = re.sub(r'\{\{w:(M1-[a-z]+-\d\d[a-z]?)\}\}', lambda m: str(ids[m.group(1)]['wave']), text)   # a wave is never typed by hand
assert '{{' not in text, re.findall(r'\{\{\w+\}\}', text)
open(D + 'M1.md', 'w').write(text)
print('M1.md', len(text.splitlines()), 'lines; choices', len(choices.C), 'rows;', fig)
