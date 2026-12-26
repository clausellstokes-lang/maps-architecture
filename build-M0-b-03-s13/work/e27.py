R='/home/user/maps-architecture/plat/bench/test/plan-first/'
def sub(f,ps):
    s=open(R+f).read()
    for a,b in ps:
        assert s.count(a)==1,(a[:60],s.count(a)); s=s.replace(a,b)
    open(R+f,'w').write(s)
sub('fabric.ts',[
("/** What S8 handed a grouped run at its first call, as it stood then. */\nexport interface Handed {\n","/** What S8 handed a grouped run at its first call, as it stood then; and what the run told the report's sink, added up by code. */\nexport interface Handed {\n  readonly told: Readonly<Record<string, number>>;\n"),
("      const handed: Handed = { live:","      const told: Record<string, number> = {};\n      const report = {\n        warning: (code: string, n = 1): void => {\n          told[code] = (told[code] ?? 0) + n;\n          (sc.report as { warning?: (code: string, n: number) => void } | undefined)?.warning?.(code, n);\n        },\n      };\n      const handed: Handed = { told, live:"),
("townStage({ k, key: ctx.key, sc }, shared","townStage({ k, key: ctx.key, sc: { ...sc, report } as unknown as typeof sc }, shared"),
])
sub('writtenTowns.ts',[
("minted: 0, seams: 0, portals: 0 };","minted: 0, seams: 0, portals: 0, warned: 0 };"),
("let handed: Handed = { live: [], seams: [] };","let handed: Handed = { told: {}, live: [], seams: [] };"),
("    expect(byId(live)).toEqual(byId([...town.handed.live, ...minted]));","    expect(live).toEqual([...town.handed.live, ...minted]);"),
("    met.minted += minted.length;","""    // The report's sink was told every warning of every plan, each once.
    const warned: Record<string, number> = {};
    for (const x of town.planned) {
      const own = { ...x.plan.report.warnings };
      if (x.lost > 0) own[LOST] = (own[LOST] ?? 0) + x.lost;
      if (Object.keys(own).length > 0) met.warned += 1;
      for (const [code, n] of Object.entries(own)) warned[code] = (warned[code] ?? 0) + n;
    }
    expect(town.handed.told).toEqual(warned);
    met.minted += minted.length;"""),
("for (const k of ['lanes', 'late', 'pieces', 'minted'] as const)","for (const k of ['lanes', 'late', 'pieces', 'minted', 'warned'] as const)"),
])
