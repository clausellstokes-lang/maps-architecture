import json
D='/home/user/maps-architecture/plat/packages/kernel/test/arr/bands/'
f=D+'s23-cases.json'; d=json.load(open(f))
inp=json.load(open('/home/user/maps-scratch/waves/s23/out/s921.json'))[0]['input']
d['networks'].append(dict(key='921',family='main',seed=20261112,index=921,op='bandUnion',input=inp))
open(f,'w').write('{\n"networks": [\n'+',\n'.join(json.dumps(n,separators=(',',':')) for n in d['networks'])+'\n],\n"faces": [\n'+',\n'.join(json.dumps(n,separators=(',',':')) for n in d['faces'])+'\n]\n}\n')
p=D+'hardening-s23.test.ts'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
sub("""  it('closingsBeyond reads a slid end by its width:""","""  it('a sliver within attractCm of the boundary is folded, never slid: main 20261112 no 921, bandUnion on rung 1, its piece 7 cm wide', () => {
    const o = run('921', 'ladder');
    expect([o.rung, o.closings.map((c) => c.kind)]).toEqual([1, ['folded']]);
  });

  it('closingsBeyond reads a slid end by its width:""")
sub("""/** The share of an L1 face that is kerb,""","""describe('LINE 7 (notes row 182): one line test for straightRun and the ring rule', () => {
  it('straightAt: the place along the line of a point within the hot pixel of it, strictly between its ends; else null', () => {
    const [A, B] = [P(0, 0), P(1000, 0)];
    expect([P(250, 0), P(500, 0), P(1, 0), P(999, 0)].map((q) => straightAt(A, q, B))).toEqual([0.25, 0.5, 0.001, 0.999]);
    // at an end, or past it, it is no crossing on the way
    for (const q of [A, B, P(-1, 0), P(1001, 0)]) expect(straightAt(A, q, B), `(${String(q.x)}, ${String(q.y)})`).toBe(null);
    // a pixel off is off: 1 cm beside an axis line, and 0.71 cm (a half diagonal) beside a slanting one is still on it
    expect(straightAt(A, P(500, 1), B)).toBe(null);
    expect(straightAt(A, P(500, 501), P(1000, 1000))).toBeCloseTo(0.5005, 6);
    expect(straightAt(A, P(500, 502), P(1000, 1000))).toBe(null);
    // no line
    expect(straightAt(A, A, A)).toBe(null);
  });
});

/** The share of an L1 face that is kerb,""")
sub("readKerb, setServedMode, UNLAID_DEEP,","readKerb, setServedMode, straightAt, UNLAID_DEEP,")
sub("""// LINE 4: Q90's three networks""","""// LINE 7 (kerb.ts `straightAt`): the line test straightRun and the exact kerb's ring rule each held a copy of.
// LINE 4: Q90's three networks""")
open(p,'w').write(s)
