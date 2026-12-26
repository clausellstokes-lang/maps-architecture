import json,re
T='/home/user/maps-scratch/waves/trial-s12/'
h=open(T+'close.head').read(); W=json.load(open('/tmp/s12show.json'))
def js(v): 
    s=json.dumps(v,ensure_ascii=False); s=re.sub(r'"([A-Za-z_]\w*)":',r'\1:',s); return s.replace('"',"'")
out=h+"const want: Record<string, { said: unknown; faces: number[]; j: string[] }> = {\n"
for k,v in ((a,b) for a,b in W.items() if '6 m before a dead' not in a): out+=f"  '{k}': {{\n    said: {js(v['said'])},\n    faces: {js(v['faces'])},\n    j: {js(v['j'])},\n  }},\n"
out+='''};

describe('the close of S5 on towns made by hand', () => {
  it.each(Object.keys(hands))('%s', (name) => {
    const t = town(hands[name]);
    const before = linesOf(t.state);
    const r = closeStreets(t.state);
    expect(said(r)).toEqual(want[name].said);
    expect(facesOf(t.state).filter((x) => x < 150)).toEqual(want[name].faces);
    expect(t.state.junctions.map((j) => `${j.kind} ${j.arms.join(' ')}`)).toEqual(want[name].j);
    expect(strayArms(t.state)).toEqual([]);
    if (r === null) expect(linesOf(t.state)).toEqual(before);
    // The close leaves nothing for a second one but what it names itself.
    const again = closeStreets(t.state);
    expect(again?.laid ?? []).toEqual([]);
    expect(again?.ended ?? []).toEqual([]);
  });
  it('a street of the close is the stage\\'s, numbered and kept in its record; one led on keeps its id, and its line is the arena\\'s', () => {
    const t = town(hands['a dead end in it']);
    const r = closeStreets(t.state) as CloseRecord;
    expect(r.record.streets.map((s) => [s.way.id, s.way.class, s.way.growthStage, s.index, s.parent])).toEqual([['way:2', 'secondary', 1, 0, 'way:1'], ['way:3', 'secondary', 1, 1, 'way:0'], ['way:4', 'secondary', 1, 2, 'way:1']]);
    expect(t.state.ways.map((w) => w.id)).toEqual(['way:0', 'way:1', 'way:2', 'way:3', 'way:4']);
    const line = linesOf(t.state)[1].slice(6).split(' ');
    expect(t.rec.streets[0].points.map(at).filter((q) => !line.includes(q))).toEqual([]);
  });
  it('two runs are one', () => {
    for (const name of ['a hole', 'cut by water']) {
      const [a, b] = [town(hands[name]), town(hands[name])];
      closeStreets(a.state);
      closeStreets(b.state);
      expect(linesOf(a.state)).toEqual(linesOf(b.state));
    }
  });
});
'''
open('/home/user/maps-scratch/s12-fin/plat/packages/layout/test/growth/s5cd/close.test.ts','w').write(out)
