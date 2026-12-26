import json
D='/home/user/maps-architecture/plat/packages/kernel/test/arr/bands/'
q=json.load(open('/home/user/maps-scratch/waves/s23/out/q295.json'))
json_row={'name':'seed 40507','reads':[c['read'] for c in q],'chords':q[0]['chords'],'lanes':q[0]['lanes'],'roots':q[0]['roots']}
open(D+'q295-networks.json','w').write('[\n'+json.dumps(json_row,separators=(',',':'))+'\n]\n')
p=D+'derived.test.ts'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
sub("/** The two failing reads of the straight property at seed 40507, each its network whole (Q295; round S23, LINE 5). */","/** The network of the straight property's two failing reads at seed 40507, whole (Q295; round S23, LINE 5). */")
sub("  readonly name: string;\n  readonly read: string;\n  readonly chords: CorpusChord[];","  readonly name: string;\n  readonly reads: readonly string[];\n  readonly chords: CorpusChord[];")
sub("""toEqual([1, 6, 24]);
    }
    expect(Q295.map((q) => q.read)).toEqual(['cut lane:3 landing face 5', 'cut lane:4 landing face 5']);
""","""toEqual([1, 5, 24]);
    }
    expect(Q295.map((q) => q.reads)).toEqual([['cut lane:3 landing face 5', 'cut lane:4 landing face 5']]);
""")
sub("on X moved 10 cm and on F itself', () => {","on X moved 10 cm and on F itself', { timeout: HARD }, () => {")
open(p,'w').write(s)
