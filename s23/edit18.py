import json
D='/home/user/maps-architecture/plat/packages/kernel/test/arr/bands/'
c=[x for x in json.load(open('/home/user/maps-scratch/waves/s23/out/along.json')) if x['name'].endswith('widened 3 no 2173')][0]['input']
p=D+'ladder.test.ts'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rows=',\n'.join('  { '+', '.join(f"{k}: "+(f"'{v}'" if isinstance(v,str) else json.dumps(v).replace('null','null')) for k,v in w.items())+' }' for w in c)
sub("/** Draw 661: the exact read's operation","/** The widened family's seed 3 draw 2173: the construction's operation closes one end along the run, its piece a sliver. */\nconst ALONG_2173: WideWay[] = [\n"+rows+",\n];\n/** Draw 661: the exact read's operation")
sub("    // draw 72's construction closes one end along the run. The spec's own read source","    // this network's construction closes one end along the run. The spec's own read source")
sub("""    const { p, faces, table } = network(ALONG_72);
    const ws = widthsOf(table);
    let looks""","""    const plain = wideNetwork(ALONG_2173);
    expect(runOp(plain.p, plain.faces, plain.table, 'corridorUnion').ok).toBe(true);
    expect(bandClosings(plain.p).map((q) => q.kind)).toEqual(['along']);
    const { p, faces, table } = wideNetwork(ALONG_2173);
    const ws = widthsOf(table);
    let looks""")
open(p,'w').write(s)
