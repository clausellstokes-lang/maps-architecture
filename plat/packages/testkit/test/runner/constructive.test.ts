// M0-k-04's listed test: "every M0 case of the constructive set runs against the kernel and returns the outcome §3.11 /
// §13.1 states for it (C-0110)" — each M0 case of M0-k-02's set on its first draws (the sweeps' first draws; the bar's
// run is the bench's `fuzz-bar`, every case at the tier's draws and every sweep whole), judged by the runner's judge:
// the scenario through the façade, every step before the last ok, the whole-arena sweep after every writer step, the
// last step's outcome and every property the case holds. The known findings (C-0227 (14)) fail as known — owned by
// another item, listed, never green. Negative controls show the judge can fail: a wrong expected outcome, a wrong code,
// a property on the wrong geometry. And the runner's own fixtures for the two §3.3 / §3.11 clauses the case data
// cannot reach (C-0227 (10), KI-2): a class floor's angle refusal under reject and repair, and the halving cap's no-op.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  casesAt,
  CONSTRUCTIVE_KNOWN,
  CONSTRUCTIVE_SET,
  constructiveCase,
  constructiveKernelJudge,
  loadOracles,
  runConstructiveOnKernel,
  runnerFramedAround,
  runnerKernelOn,
  runnerSpec,
  type ConstructiveCase,
  type ConstructiveInput,
  type ConstructiveStepOutcome,
} from '@plat/testkit';
import { absorbSliver, classFloorRow, faceRings, isFaceLive, isVertexLive, pointLocate, type KernelTx, type LatticePoint, type Plat } from '@plat/kernel';
import { CASE_DRAWS, HEAVY_DRAWS, lp } from './support.js';

beforeAll(async () => {
  await loadOracles();
});

const HEAVY = new Set(['limit/cap-rebuild-threshold']);

function draws(c: ConstructiveCase): number {
  const n = HEAVY.has(c.id) ? HEAVY_DRAWS : CASE_DRAWS;
  return c.sweep === undefined ? n : Math.min(c.sweep, n);
}

function input(c: ConstructiveCase, seed: number): ConstructiveInput {
  const g = c.generate(seed);
  if (g.kind !== 'input') throw new Error(`${c.id} is deferred`);
  return g;
}

const M0 = casesAt('M0');
const KNOWN = new Map(CONSTRUCTIVE_KNOWN.map((k) => [k.id, k]));

describe('every M0 case of the constructive set runs against the kernel and returns its stated outcome (C-0110)', () => {
  it('the set holds the M0 cases the judge runs, and the known findings name M0 cases', () => {
    expect(M0.length).toBe(134);
    for (const k of CONSTRUCTIVE_KNOWN) expect(constructiveCase(k.id)?.milestone).toBe('M0');
  });

  it.each(M0.filter((c) => !KNOWN.has(c.id)).map((c) => [c.id, c] as const))('%s', (_id, c) => {
    for (let s = 0; s < draws(c); s++) {
      const v = constructiveKernelJudge(c, input(c, s));
      if (!v.ok) expect.fail(`${c.id} seed ${String(s)}: ${v.reason}`);
    }
  }, 300_000);

  it.each(CONSTRUCTIVE_KNOWN.map((k) => [k.id, k] as const))('%s fails as its known finding (and only so)', (id, k) => {
    const c = constructiveCase(id) as ConstructiveCase;
    for (let s = 0; s < CASE_DRAWS; s++) {
      const v = constructiveKernelJudge(c, input(c, s));
      expect(v.ok, `${id} seed ${String(s)} is green: the known finding is stale`).toBe(false);
      if (!v.ok) expect(v.reason).toMatch(k.pattern);
    }
  }, 120_000);

  it('the run over the whole set counts the known findings apart, none stale, none pending', () => {
    const cheap = CONSTRUCTIVE_SET.filter((c) => !HEAVY.has(c.id));
    const r = runConstructiveOnKernel(cheap, 1);
    expect(r.pending).toEqual([]);
    expect(r.staleKnown).toEqual([]);
    expect(r.known.map((k) => k.id).sort()).toEqual(CONSTRUCTIVE_KNOWN.map((k) => k.id).sort());
    expect(r.failures).toEqual([]);
    expect(r.failedCases).toBe(0);
    expect(r.green + r.known.length).toBe(r.judged);
  }, 300_000);
});

describe('the known findings are counted as known only for their own reason (C-0227 (14))', () => {
  const two = ['geom/collinear-triple', 'geom/antenna'].map((id) => constructiveCase(id) as ConstructiveCase);
  const failing = (reason: string) => () => ({ ok: false as const, reason });

  it('a listed case failing for its pattern is known; for another reason it fails; a listed green case is stale', () => {
    const known = [{ id: 'geom/antenna', owner: 'test', pattern: /^planted pattern$/, finding: 'test' }];
    const k1 = runConstructiveOnKernel(two.slice(1), 1, { known, judge: failing('planted pattern') });
    expect([k1.known.map((k) => k.id), k1.failedCases]).toEqual([['geom/antenna'], 0]);
    const k2 = runConstructiveOnKernel(two.slice(1), 1, { known, judge: failing('another reason') });
    expect([k2.known.length, k2.failedCases]).toEqual([0, 1]);
    const k3 = runConstructiveOnKernel(two, 2, { known });
    expect([k3.staleKnown, k3.known.length, k3.green]).toEqual([['geom/antenna'], 0, 2]);
  }, 60_000);
});

describe('negative controls: the judge fails what is not the stated outcome', () => {
  /** A copy of a case with its expected outcome replaced. */
  const twisted = (id: string, expect2: ConstructiveCase['expect']): ConstructiveCase => ({ ...(constructiveCase(id) as ConstructiveCase), expect: expect2 });

  it('a refusal judged against ok, and against another code, fails', () => {
    const v1 = constructiveKernelJudge(twisted('geom/cut-through-vertex', { outcome: 'ok', holds: [], clause: 'twisted' }), input(constructiveCase('geom/cut-through-vertex') as ConstructiveCase, 0));
    expect(v1.ok).toBe(false);
    const v2 = constructiveKernelJudge(twisted('geom/cut-through-vertex', { outcome: 'refused', code: 'E_LEVEL', holds: [], clause: 'twisted' }), input(constructiveCase('geom/cut-through-vertex') as ConstructiveCase, 0));
    expect(v2.ok).toBe(false);
    expect(!v2.ok && v2.reason).toMatch(/expected E_LEVEL, got E_NOT_TWO_CROSSINGS/);
  });

  it('the whole-arena sweep after every writer step catches a write behind a step (a case whose final properties never look)', () => {
    const c = constructiveCase('index/l3-order-after-l4') as ConstructiveCase;
    expect(c.expect.holds).toEqual(['query-order-stable']);
    const g = input(c, 0);
    expect(constructiveKernelJudge(c, g).ok).toBe(true);
    const v = constructiveKernelJudge(c, g, 60_000, {
      afterStep: (p, i) => {
        if (i !== 0) return;
        // a vertex of the block's kerb pulled 50 m out behind the transaction: its edges now cross the frame's rings
        for (let w = p.slots.vertex.top - 1; w >= 0; w--) {
          if (isVertexLive(p, w) && p.vertices.level[w] === 2) {
            p.vertices.x[w] += 5_000_000;
            return;
          }
        }
      },
    });
    expect(v.ok).toBe(false);
    expect(!v.ok && v.reason).toMatch(/^invalid output after step 0 \(insertChain\)/);
  });

  it("version-kept fails where the last step moved the arena (an empty transaction's case given a committing step)", () => {
    const c = constructiveCase('limit/no-input-empty-tx') as ConstructiveCase;
    const g = input(c, 0);
    const f = g.rings.face;
    const inner = [lp(f[0].x + 100, f[0].y + 100), lp(f[0].x + 300, f[0].y + 100), lp(f[0].x + 300, f[0].y + 300), lp(f[0].x + 100, f[0].y + 300)];
    const moved = { ...g, rings: { ...g.rings, inner }, steps: [g.steps[0], { op: 'insertChain', args: { ring: 'inner', level: 1, cls: 'mandatory', role: 'way' } }] };
    const v = constructiveKernelJudge(c, moved);
    expect(v.ok).toBe(false);
    expect(!v.ok && v.reason).toMatch(/version-kept/);
  });

  it('held-unmoved fails when a named point moved (every named point is checked, not the first)', () => {
    const c = constructiveCase('limit/cap-held-closure') as ConstructiveCase;
    const g = input(c, 0);
    expect(constructiveKernelJudge(c, g).ok).toBe(true);
    // The finer chain's far end moves with the drag; named as held (after the real held point), the judge must see it.
    const b = g.chains.l2[1];
    const twisted = { ...g, points: { ...g.points, moved: b }, params: { ...g.params, held: ['held', 'moved'] } };
    const v = constructiveKernelJudge(c, twisted);
    expect(v.ok).toBe(false);
    expect(!v.ok && v.reason).toMatch(/held-unmoved: a held vertex/);
  });

  it('a property checked on geometry that does not hold it fails (the target moved one centimetre)', () => {
    const c = constructiveCase('move/vertex-near-endpoint') as ConstructiveCase;
    const g = input(c, 0);
    const moved = { ...g, points: { ...g.points, target: lp(g.points.target.x + 1, g.points.target.y) } };
    const v = constructiveKernelJudge(c, moved);
    expect(v.ok).toBe(false);
    expect(!v.ok && v.reason).toMatch(/lands-on-target/);
  });

  it('oracle-agreement fails a drawn case whose face count is a neck, which a run may hold and a drawn case may not', () => {
    // a straight strip, 40 m by 10 m, and the result the judge reads cut in two 3 cm apart: the area and the face rule hold
    const c = constructiveCase('further/buffer-flat-ends') as ConstructiveCase;
    const g = input(c, 0);
    const strip = { ...g, chains: { ...g.chains, chain: [lp(0, 0), lp(4000, 0)] }, params: { ...g.params, halfWidthCm: 500 } };
    const cut = (r: ConstructiveStepOutcome): ConstructiveStepOutcome => {
      if (r.kind !== 'ok') return r;
      const [ring] = r.value as LatticePoint[][];
      const [xs, ys] = [ring.map((q) => q.x), ring.map((q) => q.y)];
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const box = (a: number, b: number): LatticePoint[] => [lp(a, y0), lp(b, y0), lp(b, y1), lp(a, y1)];
      return { ...r, value: [box(x0, x0 + 2000), box(x0 + 2003, x1)] };
    };
    expect(constructiveKernelJudge(c, strip, 60_000, { step: (_op, _i, run) => run() })).toMatchObject({ ok: true });
    const v = constructiveKernelJudge(c, strip, 60_000, { step: (_op, _i, run) => cut(run()) });
    expect(!v.ok && v.reason).toBe('oracle-agreement: clipper2: 2 faces against 1');
  });

  it("lands-on-target fails where a vertex stands at the target but the incoming chain's end does not (it ends 1 m short)", () => {
    const c = constructiveCase('move/vertex-near-endpoint') as ConstructiveCase;
    const g = input(c, 0);
    const [far, v] = g.chains.incoming;
    const short = { ...g, chains: { ...g.chains, incoming: [far, lp(Math.round((far.x + v.x) / 2), Math.round((far.y + v.y) / 2))] } };
    const r = constructiveKernelJudge(c, short);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.reason).toMatch(/^lands-on-target: the incoming chain's end is not the target vertex$/);
  });

  /** The last step's outcome replaced by `out` without running it (the arena as the step before left it). */
  const lastStep = (g: ConstructiveInput, out: ConstructiveStepOutcome) => ({
    step: (_op: string, i: number, run: () => ConstructiveStepOutcome) => (i === g.steps.length - 1 ? out : run()),
  });
  const refusal = (code: string, detail: string): ConstructiveStepOutcome => ({ kind: 'refused', code, detail, refusal: { ok: false, code, detail } as never });

  it("§3.6 (2)'s graze pre-emption needs the draw's geometry: a 'runs along' refusal of a cut that does not graze fails", () => {
    const c = constructiveCase('geom/cut-ends-at-vertex') as ConstructiveCase;
    expect(c.expect.outcome).toBe('ok');
    for (let s = 0; s < CASE_DRAWS; s++) {
      const g = input(c, s);
      expect(constructiveKernelJudge(c, g).ok).toBe(true);
      const r = constructiveKernelJudge(c, g, 60_000, lastStep(g, refusal('E_NOT_TWO_CROSSINGS', 'the cut runs along the boundary edge (planted)')));
      expect(r.ok, `seed ${String(s)}`).toBe(false);
      expect(!r.ok && r.reason).toMatch(/^expected ok, got E_NOT_TWO_CROSSINGS the cut runs along the boundary edge/);
    }
  });

  it("the role-consistency reading needs the case's simple-runs: a role-consistency refusal of an ok insertion without it fails", () => {
    const c = constructiveCase('move/vertex-near-endpoint') as ConstructiveCase;
    expect(c.expect.holds).not.toContain('simple-runs');
    const g = input(c, 0);
    const r = constructiveKernelJudge(c, g, 60_000, lastStep(g, refusal('E_INVARIANT', 'role-consistency: (way, entity:planted) branches')));
    expect(r.ok).toBe(false);
    expect(!r.ok && r.reason).toMatch(/^expected ok, got E_INVARIANT role-consistency/);
  });

  it('children-tile-parent fails on a child and an unrelated face given as the split (C-0240 (1))', () => {
    const c = constructiveCase('geom/cut-ends-at-vertex') as ConstructiveCase;
    expect(c.expect.holds).toContain('children-tile-parent');
    for (let s = 0; s < CASE_DRAWS; s++) {
      const g = input(c, s);
      let arena: Plat | null = null;
      const v = constructiveKernelJudge(c, g, 60_000, {
        afterStep: (p) => {
          arena = p;
        },
        step: (_op, i, run) => {
          const r = run();
          if (i !== g.steps.length - 1 || r.kind !== 'ok' || arena === null) return r;
          // the split's second child swapped for another live L1 face (the frame's): the arena untouched, the sweep clean
          const [c1, c2] = r.value as [number, number];
          const p = arena as Plat;
          let other = -1;
          for (let f = 0; f < p.slots.face[1].top && other < 0; f++) if (isFaceLive(p, 1, f) && f !== c1 && f !== c2) other = f;
          return { ...r, value: [c1, other] };
        },
      });
      expect(v.ok, `seed ${String(s)}`).toBe(false);
      expect(!v.ok && v.reason).toMatch(/^children-tile-parent: the children do not tile the parent: /);
    }
  });

  it('a child shrunk behind the split (a parent vertex moved 1 cm) fails the judge', () => {
    const c = constructiveCase('geom/cut-ends-at-vertex') as ConstructiveCase;
    const g = input(c, 0);
    const v = constructiveKernelJudge(c, g, 60_000, {
      afterStep: (p, i) => {
        if (i !== g.steps.length - 1) return;
        let best = -1;
        for (let w = 0; w < p.slots.vertex.top; w++) {
          if (!isVertexLive(p, w) || p.vertices.level[w] !== 1) continue;
          if (best < 0 || p.vertices.y[w] < p.vertices.y[best] || (p.vertices.y[w] === p.vertices.y[best] && p.vertices.x[w] < p.vertices.x[best])) best = w;
        }
        p.vertices.y[best] += 1;
      },
    });
    expect(v.ok).toBe(false);
    // the sweep after the split sees the moved vertex first (its index box no longer holds it)
    expect(!v.ok && v.reason).toMatch(/^invalid output after step \d+ \(splitFace\): index-freshness/);
  });

  it('a child changed inside the split step, after its commit, by a real transaction (a closed ring inserted in it, the sweep clean) fails children-tile-parent: the parent is the one read before the split, never one read after it (N-15)', () => {
    const c = constructiveCase('geom/cut-ends-at-vertex') as ConstructiveCase;
    let reached = 0;
    for (let s = 0; s < CASE_DRAWS; s++) {
      const g = input(c, s);
      let inserted = false;
      const v = constructiveKernelJudge(c, g, 60_000, {
        tx: (op, commit, p) => {
          const r = commit();
          if (op !== 'splitFace' || !r.ok) return r;
          // a square round the first child's vertex centroid (the children of a straight cut across a triangle are
          // convex), its half-side half the centroid's distance to the child's nearest edge: its area2 (8h²) exceeds
          // the landing bound, so the tiling — read against the pre-split parent — cannot absorb the hole it makes
          const ring = faceRings(p, 1, (r.value as { value: [number, number] }).value[0])[0];
          const n = ring.length;
          const gx = ring.reduce((t, q) => t + q.x, 0) / n;
          const gy = ring.reduce((t, q) => t + q.y, 0) / n;
          let dmin = Infinity;
          for (let j = 0; j < n; j++) {
            const [a, b] = [ring[j], ring[(j + 1) % n]];
            dmin = Math.min(dmin, Math.abs((b.x - a.x) * (gy - a.y) - (b.y - a.y) * (gx - a.x)) / Math.hypot(b.x - a.x, b.y - a.y));
          }
          const h = Math.floor(dmin / 2);
          const [cx, cy] = [Math.round(gx), Math.round(gy)];
          if (h < 13) return r;
          const sq = [lp(cx - h, cy - h), lp(cx + h, cy - h), lp(cx + h, cy + h), lp(cx - h, cy + h)] as LatticePoint[];
          const k = runnerKernelOn([p]);
          inserted = k.tx(runnerSpec(1), (o) => k.geom.insertChain(o, sq, [{ role: 'way', entity: 'way:planted-ring' }], 'mandatory', { closed: true })).ok;
          return r;
        },
      });
      if (!inserted) continue;
      reached++;
      expect(v.ok, `seed ${String(s)}`).toBe(false);
      expect(!v.ok && v.reason).toMatch(/^children-tile-parent: the children do not tile the parent: the children's joint boundary holds area2 \d+, the parent \d+/);
    }
    expect(reached).toBeGreaterThanOrEqual(2);
    // nothing planted: the same draws green
    for (let s = 0; s < CASE_DRAWS; s++) expect(constructiveKernelJudge(c, input(c, s), 60_000, { tx: (_op, commit) => commit() }).ok, `seed ${String(s)}`).toBe(true);
  });

  it('an ok case whose outcome is a downgrade fails where the skeleton path is due (skel/notched-rectangle holds skeleton-valid)', () => {
    const c = constructiveCase('skel/notched-rectangle') as ConstructiveCase;
    const g = input(c, 0);
    // A 2° corner: the contract refuses it, a downgrade where the case states the skeleton path.
    const sharp = { ...g, rings: { outer: [lp(0, 0), lp(2000, 0), lp(2000, 70)] } };
    const v = constructiveKernelJudge(c, sharp);
    expect(v.ok).toBe(false);
  });
});

describe('the static reading from the built bundle (N-7)', () => {
  it("kernel-reads-no-model resolves @plat/kernel through the package, from testkit's dist/index.js as from its source", () => {
    const c = constructiveCase('limit/data-no-dossier') as ConstructiveCase;
    expect(c.expect.outcome).toBe('static');
    expect(constructiveKernelJudge(c, input(c, 0))).toEqual({ ok: true });
    // the bundle `corepack pnpm build` writes (the gates build before they test), run by plain Node: no source path
    const bundle = fileURLToPath(new URL('../../dist/index.js', import.meta.url));
    expect(existsSync(bundle), 'packages/testkit/dist/index.js — run corepack pnpm build first').toBe(true);
    const script = `const m = await import(${JSON.stringify(pathToFileURL(bundle).href)}); const c = m.constructiveCase('limit/data-no-dossier'); console.log(JSON.stringify(m.constructiveKernelJudge(c, c.generate(0))));`;
    const r = spawnSync(process.execPath, ['--input-type=module', '-e', script], { encoding: 'utf8', timeout: 120_000 });
    expect([r.status, r.stdout.trim(), r.stderr.split('\n').find((l) => /Error/.test(l)) ?? '']).toEqual([0, '{"ok":true}', '']);
  }, 180_000);
});

describe("the runner's own fixtures for clauses the case data cannot reach", () => {
  /** An L1 face and a straight cut leaving a corner child whose angle is `cdeg` (centidegrees) — above minFaceAngle. */
  function angleRun(cdeg: number, minAngleCdeg: number, onFail: 'reject' | 'repair') {
    const W = 8_000;
    const H = 4_000;
    const x2 = 3_000;
    const y1 = Math.round(x2 * Math.tan((cdeg * Math.PI) / 18_000));
    const face = [lp(0, 0), lp(W, 0), lp(W, H), lp(0, H)];
    const p = runnerFramedAround(face);
    if (p === null) throw new Error('no frame');
    const env = {
      floors: () => ({ minWidthCm: 1, minAreaCm2: 1, minAngleCdeg }),
      repair: absorbSliver,
    };
    const k = runnerKernelOn([p], { base: env as never });
    const f = k.tx(runnerSpec(1), (o) => k.geom.insertChain(o, face, [{ role: 'way', entity: 'way:face' }], 'mandatory', { closed: true }));
    expect(f.ok).toBe(true);
    const at = pointLocate(p, p.key, 1, lp(W / 2, H / 2));
    if (at.on !== 'face') throw new Error('no face');
    const v = p.version;
    const over: Partial<KernelTx> = { expect: [classFloorRow('angle')], onFail };
    const r = k.tx(runnerSpec(2, over), (o) => k.geom.splitFace(o, at.face, [lp(0, y1), lp(x2, 0)], { rows: [{ role: 'plot_line', entity: 'plot_line:cut' }], faceLevel: at.level }));
    return { r, kept: p.version === v };
  }

  it('§3.3 reject: a child corner of 7° under a 10° class floor → E_BELOW_MIN_ANGLE, the version kept', () => {
    const { r, kept } = angleRun(700, 1000, 'reject');
    expect(r.ok).toBe(false);
    expect(!r.ok && r.code).toBe('E_BELOW_MIN_ANGLE');
    expect(kept).toBe(true);
  });

  it('§3.3 repair: a face below its angle floor is still rejected after the repair → E_BELOW_MIN_ANGLE', () => {
    const { r, kept } = angleRun(700, 1000, 'repair');
    expect(!r.ok && r.code).toBe('E_BELOW_MIN_ANGLE');
    expect(kept).toBe(true);
  });

  it('control: the same cut under a 5° floor commits', () => {
    expect(angleRun(700, 500, 'reject').r.ok).toBe(true);
  });

  it('§3.11 the caps: a move every halving of which would shorten an edge below minEdge — 8 halvings, then a reported no-op', () => {
    // The moved vertex 30 cm from its neighbour (beyond attractCm, so it stands), dragged 2 000 cm toward it: even
    // 2 000 / 2⁸ ≈ 7.8 cm takes the edge below minEdge, so every strength fails validation.
    const chain = [lp(0, 0), lp(30, 0), lp(30, 900)];
    const p = runnerFramedAround(chain);
    if (p === null) throw new Error('no frame');
    const k = runnerKernelOn([p]);
    expect(k.tx(runnerSpec(1), (o) => k.geom.insertChain(o, chain, [{ role: 'way', entity: 'way:c' }], 'mandatory')).ok).toBe(true);
    const v = p.version;
    let report: { applied: boolean; halvings: number; moves: unknown[] } | null = null;
    const r = k.tx(runnerSpec(1), (o) => {
      const w = k.geom.warp(o, { displacement: () => ({ x: -2000, y: 0 }) }, 1, [lp(20, -10), lp(40, -10), lp(40, 10), lp(20, 10)]);
      if (w.ok) report = w.value;
      return w;
    });
    expect(r.ok).toBe(true);
    expect(report).toMatchObject({ applied: false, halvings: 8, moves: [] });
    expect(p.version).toBe(v); // a no-op commits nothing
    // control: a drag that keeps the edge long enough commits at the first strength
    const r2 = k.tx(runnerSpec(1), (o) => k.geom.warp(o, { displacement: () => ({ x: 4, y: 0 }) }, 1, [lp(20, -10), lp(40, -10), lp(40, 10), lp(20, 10)]));
    expect(r2.ok && (r2.value.value as { applied: boolean; halvings: number }).halvings).toBe(0);
  });
});
