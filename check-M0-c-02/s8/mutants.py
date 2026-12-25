#!/usr/bin/env python3
# mutants.py check | apply <id> <plat dir> | restore <plat dir> | tests <id> | ids
# check/M0-c-02-close-s8's own targeted mutants (J169): one exact replacement (or several) each, in a scratch mirror only.
import sys,os,shutil
T='/home/user/maps-architecture/plat'
L='packages/layout/'
W,TR,ST,CM,BD,BA,SU,Q1=(L+'src/enceinte/water.ts',L+'src/enceinte/trace.ts',L+'src/enceinte/strips.ts',L+'src/enceinte/commit.ts',L+'src/growth/boundary.ts',L+'src/pipeline/base.ts',L+'test/enceinte/support.ts',L+'test/enceinte/q173sites.test.ts')
FILES=[W,TR,ST,CM,BD,BA,SU,Q1]
E=L+'test/enceinte/'; G=L+'test/growth/s5ab/'
S_W=[E+'crossing.test.ts',E+'chord.test.ts',E+'bend.test.ts',E+'water.test.ts']
S_3=[E+'corner.test.ts',E+'fwall.test.ts']
S_4w=[E+'ways.test.ts']; S_4f=[E+'fwall.test.ts']
S_5=[E+'siteseeds.test.ts']
S_6=[E+'bandslack.test.ts',G+'second-try.test.ts']
S_7=[E+'oneroad.test.ts',E+'strips.test.ts']
S_8=[G+'later-gates.test.ts',E+'corridor.test.ts',E+'oneroad.test.ts',E+'strips.test.ts',E+'ways.test.ts',G+'span.test.ts']
S_9=[E+'oneroad.test.ts',E+'strips.test.ts',L+'test/pipeline/base/loose.test.ts']
M={}
def m(i,line,what,tests,*reps): M[i]=(line,what,tests,reps)
# LINE 1
m('1a',1,"only the exit's land side read",S_W,(W,"const e = c.entry === crossings[i].entry ? -1 : bankAt(placed, c.entry, c.exit, -1);","const e = -1;"))
m('1b',1,"only the entry's land side read",S_W,(W,"const x = c.exit === crossings[i].exit ? -1 : bankAt(placed, c.exit, c.entry, 1);","const x = -1;"))
m('1c',1,"the contact condition left out of the route",S_W,(W,"bankRoute(w, entry, a.j, end, b.j, band, along.has(i) ? free : undefined)","bankRoute(w, entry, a.j, end, b.j, band, undefined)"))
m('1d',1,"the spur kept (runStraight never called)",S_W,(W,"if (wet !== null && along.has(cutOf[i])) runStraight(out, walk, other, pins, keep, wet, band);",""))
m('1e',1,"the trimming's gate guard dropped",S_W,(W,"if (drop.some((i) => pins.has(keyOf(out[i]))) || wet.over(land, out[bank]) || !sideHolds(","if (wet.over(land, out[bank]) || !sideHolds("))
m('1f',1,"the trimming's band test dropped",S_W,(W,"wet.over(land, out[bank]) || !sideHolds(land, out[bank], band.ring, bandLimit(band.bandCm))) return;","wet.over(land, out[bank])) return;"))
m('1g',1,"the failed route handed on as clear (the unsettled crossing marked clear)",S_W,(W,"settled[i] = { ...crossings[i], clear: false };","settled[i] = { ...crossings[i], clear: true };"))
m('1h',1,"the failed route handed on as settled (the settling not undone)",S_W,(W,"settled[i] = { ...crossings[i], clear: false };",""))
# LINE 2
m('2a',2,"only the entry's walk cut back",S_W,(W,"cutBack(out, walk, other, banks, pins, keep);\n","if (walk === w.into) cutBack(out, walk, other, banks, pins, keep);\n"))
m('2b',2,"only the exit's walk cut back",S_W,(W,"cutBack(out, walk, other, banks, pins, keep);\n","if (walk === w.from) cutBack(out, walk, other, banks, pins, keep);\n"))
m('2c',2,"the nearest repeated point taken",S_W,(W,"for (let q = last; q >= 0; q -= 1) {","for (let q = 0; q <= last; q += 1) {"))
m('2d',2,"only a route made by line 1 cut back",S_W,(W,"cutBack(out, walk, other, banks, pins, keep);\n","if (along.has(cutOf[i])) cutBack(out, walk, other, banks, pins, keep);\n"))
m('2e',2,"the keep set left as it was",S_W,(W,"cutBack(out, walk, other, banks, pins, keep);\n","cutBack(out, walk, other, banks, pins, new Set(keep));\n"))
m('2f',2,"cutBack's gate guard dropped",S_W,(W,"if (!drop.some((i) => pins.has(keyOf(out[i])))) dropAt(out, drop, keep);","dropAt(out, drop, keep);"))
# LINE 3
m('3a',3,"the second pass left out",S_3,(TR,"const parted = partedCorners(merged.ring, fixedKeys, wet);","const parted = null as ReturnType<typeof partedCorners>;"))
m('3b',3,"step (3) left out",S_3,(TR,"else changed = step(b, q, a, p) || step(a, p, b, q);","else changed = false;"))
m('3c',3,"step (3)'s dry test dropped",S_3,(TR,"if (segD2(to, w, pt(pin), pt(far)) <= clear2 || wet.over(to, w) || wet.over(w, pt(pin))) continue;","if (segD2(to, w, pt(pin), pt(far)) <= clear2) continue;"))
m('3d',3,"the clearance taken at the touch itself (26 cm, not 27)",S_3,(TR,"const clear2 = (TOUCH_CM + 1) * (TOUCH_CM + 1);","const clear2 = t2;"))
# LINE 4
m('X131b',4,"the arena's ways never read as stops",S_4w,(ST,"if (widest !== undefined || records.size > 0) {","if ((widest !== undefined || records.size > 0) && records.size < 0) {"))
m('X132c',4,"a side takes the narrowest value the profile reaches on it",S_4w,(ST,"let top = Math.max(valueAt(t0, true), valueAt(t1, false));","let top = Math.min(valueAt(t0, true), valueAt(t1, false));"),(ST,"if (kn.t > t0 && kn.t < t1) top = Math.max(top, kn.v);","if (kn.t > t0 && kn.t < t1) top = Math.min(top, kn.v);"))
m('X132d',4,"a lost knot gives the profile's narrowest value",S_4w,(ST,"if (lost) return [{ path: [...run], halfWidthCm: Math.max(...values) * 0.5 }];","if (lost) return [{ path: [...run], halfWidthCm: Math.min(...values) * 0.5 }];"))
m('XF1',4,"the untangle retry dropped",S_4f,(TR,"[{ p: untangle(b.ring, b.pulled, wet), smooth: true }, { p: unpulled, smooth: true }, { p: unpulled, smooth: false }]","[{ p: unpulled, smooth: true }, { p: unpulled, smooth: false }]"))
m('XN1',4,"mergedNear's fixed guards dropped",S_4f,(TR,"if (!fixed.has(key(ring[i])) && !wet.over(ring[last], ring[i + 1 === n ? 0 : i + 1])) continue;","if (!wet.over(ring[last], ring[i + 1 === n ? 0 : i + 1])) continue;"),(TR,"if (!fixed.has(key(ring[last])) && !wet.over(before, ring[i])) {","if (!wet.over(before, ring[i])) {"),(TR,"if (!fixed.has(key(ring[z])) && !wet.over(ring[out[out.length - 2]], ring[out[0]])) out.pop();","if (!wet.over(ring[out[out.length - 2]], ring[out[0]])) out.pop();"),(TR,"else if (!fixed.has(key(ring[out[0]])) && !wet.over(ring[z], ring[out[1]])) out.shift();","else if (!wet.over(ring[z], ring[out[1]])) out.shift();"))
m('XD1',4,"any refusal of a setback chain's insertion skipped",S_4w,(ST,"if (r.code === 'E_DEGENERATE' && r.detail === 'empty') continue;","continue;"))
# LINE 5
m('5a',5,"any other value of PLAT_SITE_SEEDS read as reduced, no error",S_5,(SU,"if (v === undefined) return 'reduced';","if (v !== 'full') return 'reduced';"))
m('5b',5,"a seed file reads the environment itself (bracket form)",S_5,(Q1,"const FULL = siteSeeds() === 'full';","const FULL = siteSeeds() === 'full' || process.env['PLAT_FUZZ_RUNS'] === '10000';"))
# LINE 6
m('6a',6,"the slack at 26 cm",S_6,(TR,"export const BAND_SLACK_CM = Math.ceil(Math.sqrt(8 * TOUCH_CM * TOUCH_CM));","export const BAND_SLACK_CM = TOUCH_CM;"))
m('6b',6,"the proofs held to the smaller band",S_6,(TR,"const band = proofBand - (opts.bandSlackCm ?? 0);","const band = cells.bandCm - (opts.bandSlackCm ?? 0);"),(TR,"const proofBand = cells.bandCm;","const proofBand = cells.bandCm - (opts.bandSlackCm ?? 0);"))
m('6c',6,"the second try on the first seam",S_6,(BD,"const seam = arm();","const seam = host;"))
m('6d',6,"the second try on any refusal",S_6,(TR,"return !r.ok && r.detail.endsWith(`[${BAND_MOVED_TAG}]`);","return !r.ok;"))
m('6e1',6,"the second try's refusal returned (stage 1)",S_6,(CM,"const traced = second.ok ? second : first;","const traced = second;"))
m('6e2',6,"the second try's refusal returned (later stages)",S_6,(BD,"    if (second.ok) {\n      host = seam;\n      traced = second;\n    }","    {\n      host = seam;\n      traced = second;\n    }"))
# LINE 7
m('7a',7,"the window kept beside the whole route",S_7,(ST,"if (window !== undefined) {\n      const [at, w] = window;","if (window !== undefined && given.length < 0) {\n      const [at, w] = window;"))
m('7b',7,"the stop's path left as the window's",S_7,(ST,"corridors.set(at, { stop: { ...w.stop, path: x.path }, rings: c.value });","corridors.set(at, { stop: w.stop, rings: c.value });"))
m('7c',7,"a corridor put in another gate's window's place",S_7,(ST,"given.includes(w.stop) && w.stop.gate === x.gate","given.includes(w.stop)"))
# LINE 8
m('8a',8,"the stub always",S_8,(BD,"    if (wayThrough(kernel, key, q) !== null) continue;\n",""))
m('8b',8,"the width not passed",S_8,(BD,"stops, wayHalfWidthCm: half, frame: site.frameRing","stops, frame: site.frameRing"))
m('8c',8,"the end of a run taken",S_8,(ST,"if (run.some((r, i) => i > 0 && i + 1 < run.length && r.x === q.x && r.y === q.y)) return run;","if (run.some((r) => r.x === q.x && r.y === q.y)) return run;"))
m('8d',8,"(c) left out: a corridor a gate, not a run",S_8,(ST,"    if ([...corridors.values()].some((x) => x.stop.halfWidthCm === s.halfWidthCm && samePath(x.stop.path, s.path))) continue;\n",""))
m('8e',8,"(d) left out: the cap's direction never turned",S_8,(ST,"const d = inside(trace, { x: t.x + along.x * 100, y: t.y + along.y * 100 }) ? { x: -along.x, y: -along.y } : along;","const d = along;"))
m('8f',8,"half the width",S_8,(BD,"stops, wayHalfWidthCm: half, frame: site.frameRing","stops, wayHalfWidthCm: Math.round(half / 2), frame: site.frameRing"))
# LINE 9
m('9a',9,"every setback edge listed (one direction looked up twice)",S_9,(ST,"if (f === undefined || f !== faceOf.get(sideKey(b, a))) continue;","if (f === undefined || f !== faceOf.get(sideKey(a, b))) continue;"))
m('9b',9,"runs not joined",S_9,(ST,"if (!r.at.has(keyOf(a)) && !r.at.has(keyOf(b))) continue;","if (runs.length >= 0) continue;"))
m('9c',9,"every enceinte's edges read",S_9,(ST,"for (const pts of runPoints(k, key, { role: 'setback', entity })) {","for (const pts of [entity, 'enceinte:1', 'enceinte:2', 'enceinte:3'].filter((e, i, l) => l.indexOf(e) === i).flatMap((e) => runPoints(k, key, { role: 'setback', entity: e }))) {"))
m('9d',9,"the shortest first",S_9,(ST,"return runs.sort((p, q) => q.lengthCm - p.lengthCm)","return runs.sort((p, q) => p.lengthCm - q.lengthCm)"))
m('9e',9,"the bound dropped",S_9,(BA,"const n = strips.loose.filter((r) => r.lengthCm > strips.widthsCm.outer).length;","const n = strips.loose.length;"))
m('9f',9,"the count of S5a dropped",S_9,(BA,"          if (laid !== null) countLoose(laid.strips, ctx);\n",""))
m('9g',9,"OWN: the bound at the inner strip's width",S_9,(BA,"r.lengthCm > strips.widthsCm.outer","r.lengthCm > strips.widthsCm.inner"))
def apply(i,plat):
    for f,old,new in M[i][3]:
        p=os.path.join(plat,f); s=open(p).read()
        if s.count(old)!=1: raise SystemExit(f'{i}: {f}: the old text occurs {s.count(old)} times')
        open(p,'w').write(s.replace(old,new))
def restore(plat):
    for f in FILES: shutil.copyfile(os.path.join(T,f),os.path.join(plat,f))
c=sys.argv[1]
if c=='ids': print(' '.join(M))
elif c=='tests': print(' '.join(M[sys.argv[2]][2]))
elif c=='env': print('PLAT_SITE_SEEDS=full' if sys.argv[2]=='BASE3' or M.get(sys.argv[2],(0,))[0]==3 else 'OWN_NONE=1')
elif c=='table':
    for i,(l,w,t,r) in M.items(): print(f'{i}\tLINE {l}\t{w}\t{" ".join(os.path.basename(x) for x in t)}')
elif c=='restore': restore(sys.argv[2])
elif c=='apply': restore(sys.argv[3]); apply(sys.argv[2],sys.argv[3])
elif c=='check':
    bad=0
    for i in M:
        for f,old,new in M[i][3]:
            n=open(os.path.join(T,f)).read().count(old)
            if n!=1: print(i,f,'occurs',n); bad+=1
    print('mutants',len(M),'bad',bad)
