// M0-e-01: the base TerrainStrategy — `terrain(bp, ctx, k): KernelResult<Terrain>` (§4.12) under a hand-built
// StageContext (C-0123's pattern) — and S1 (1)'s heightfield mechanism (§4.2 S1 (1)): the stream it draws (`terrain.noise`
// on the town root's key, §6.1), two runs byte-identical and another seed another terrain, the frame law, the record's
// fields, the relief class's amplitude, the fine octave inside the frame only, and the refusals.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { CONCERNS, fbm, noiseStream, streamFromKey } from '@plat/kernel';
import { generatedLifecycle, type Terrain } from '@plat/model';
import { BASE_WAVELENGTH_M, baseTerrain, buildTerrain, flatTerrain, GROUND_KEY, heightGrid, siteFrame, TERRAIN_ID, TOWN_ROOT, type TerrainBlueprint } from '../../src/terrain/index.js';
import { rungProfile } from '@plat/tables';
import { extremes, frame, noiseFor, paramsOf, pt, siteContext, TABLES, terrainOf } from './support.js';

const BP: TerrainBlueprint = {
  size: {},
  site: { relief: 'hilly', primitives: [{ kind: 'hill', at: pt(0, 0), radiusM: 400, heightM: 60 }], baseElevationM: 212.5, wind: { bearingCdeg: 27000, strength: 0.4 } },
};

function run(seed: number, bp: TerrainBlueprint = BP, rung: 'TOWN' | 'CITY' | 'METROPOLIS' = 'TOWN', epoch = 0): { t: Terrain; ctx: ReturnType<typeof siteContext> } {
  const ctx = siteContext(seed, rung, epoch);
  const r = baseTerrain.terrain(bp, ctx, undefined);
  if (!r.ok) throw new Error(`${r.code} ${r.detail}`);
  return { t: r.value, ctx };
}

function bytes(t: Terrain): Buffer {
  return Buffer.from(t.heightCm.buffer, t.heightCm.byteOffset, t.heightCm.byteLength);
}

describe('baseTerrain.terrain(bp, ctx, k) (§4.12)', { timeout: 60_000 }, () => {
  it('draws one stream — terrain.noise on the town root (TOWN_ROOT) — through the context, and builds on it', () => {
    const { t, ctx } = run(77);
    expect(ctx.requests).toEqual([{ concern: CONCERNS['terrain.noise'], entity: TOWN_ROOT }]);
    // §6.1's other S1 terrain concern is registered and unread at M0 (C-0167 (1)): the primitives are the request's and
    // nothing about them is drawn; its first reader is M1's.
    expect(ctx.requests.map((q) => q.concern)).not.toContain(CONCERNS['terrain.controls']);
    expect(TOWN_ROOT).toBe(0);
    const f = siteFrame({}, rungProfile('TOWN'), TABLES);
    if (!f.ok) throw new Error(f.detail);
    const direct = buildTerrain({ id: TERRAIN_ID, key: GROUND_KEY, frame: f.value, params: paramsOf('TOWN'), epoch: 0 }, BP.site, noiseFor(77));
    expect(direct.ok && bytes(direct.value).equals(bytes(t))).toBe(true);
  });

  it('two runs of one blueprint and seed are byte-identical; another seed gives another terrain', () => {
    const a = run(1).t;
    const b = run(1).t;
    const c = run(2).t;
    expect(bytes(a).equals(bytes(b))).toBe(true);
    expect(a).toEqual(b);
    let same = 0;
    for (let i = 0; i < a.heightCm.length; i += 1) if (a.heightCm[i] === c.heightCm[i]) same += 1;
    expect(same).toBeLessThan(a.heightCm.length / 10);
  }, 60_000);

  it('writes the record: the town\'s frame by the frame law, the rung\'s raster, the datum, sea level, wind, features, lifecycle', () => {
    const { t } = run(5, BP, 'TOWN', 3);
    const g = heightGrid(frame(4), 500);
    expect([t.cellCm, t.cols, t.rows, t.originX, t.originY]).toEqual([500, g.cols, g.rows, g.originX, g.originY]);
    expect([t.cols, t.rows]).toEqual([640, 640]);
    expect(t.id).toBe(TERRAIN_ID);
    expect(t.key).toEqual({ layer: 'ground', part: 0 });
    expect(t.datumCm).toBe(21250);
    expect(t.seaLevelCm).toBe(-21250);
    expect(t.reliefLimitCm).toBe(1_000_000);
    expect(t.wind).toEqual({ bearingCdeg: 27000, strength: 0.4 });
    expect(t.features).toEqual([{ kind: 'hill', at: { x: 0, y: 0 } }]);
    expect(t.lifecycle).toEqual(generatedLifecycle(3)); // the whole stamp on this path, its existence and flags too
    const calm = run(5, { size: {}, site: { relief: 'plain' } }).t;
    expect(calm.wind).toEqual({ bearingCdeg: 0, strength: 0 });
    expect(calm.datumCm).toBe(0);
    expect(Object.is(calm.seaLevelCm, 0)).toBe(true);
  });

  it('a CITY at its target population: a 5 km frame, 1 000 × 1 000 cells of 8 m, the hydrology grid 320²', () => {
    const { t } = run(9, { size: {}, site: { relief: 'rolling' } }, 'CITY');
    expect([t.cellCm, t.cols, t.rows]).toEqual([800, 1000, 1000]);
    expect([t.hydro.cellCm, t.hydro.cols, t.hydro.rows]).toEqual([2500, 320, 320]);
  }, 120_000);

  it('refuses an unknown relief class, a base elevation that is not finite and an aspect outside [0.5, 2]', () => {
    const ctx = () => siteContext(1);
    expect(baseTerrain.terrain({ size: {}, site: { relief: 'alpine' as never } }, ctx(), undefined)).toEqual({ ok: false, code: 'E_OUT_OF_RANGE', detail: 'relief' });
    expect(baseTerrain.terrain({ size: {}, site: { relief: 'plain', baseElevationM: Number.NaN } }, ctx(), undefined)).toEqual({ ok: false, code: 'E_OUT_OF_RANGE', detail: 'datum' });
    expect(baseTerrain.terrain({ size: { aspect: 2.5 }, site: { relief: 'plain' } }, ctx(), undefined)).toEqual({ ok: false, code: 'E_OUT_OF_RANGE', detail: 'aspect' });
  });

  it('refuses a rung off the base ladder (the village rows are volume 7\'s) with `rung`, drawing no stream', () => {
    // Hardening S1, L27 (a): the strategy's own rung refusal, held apart from the frame law's and the tables' refusals.
    for (const rung of ['VILLAGE', 'HAMLET', 'THORP'] as const) {
      const ctx = siteContext(1);
      const off = { ...ctx, rung: { ...ctx.rung, rung: rung as never } };
      expect(baseTerrain.terrain({ size: {}, site: { relief: 'plain' } }, off, undefined)).toEqual({ ok: false, code: 'E_OUT_OF_RANGE', detail: 'rung' });
      expect(ctx.requests).toEqual([]);
    }
  });

  it('gives every record a lifecycle of its own: a fresh, unfrozen object per call, never one shared per epoch', () => {
    // Hardening S1, N-c1-2 and N-c1-6: later steps write on a record's lifecycle (§2.8), so no two records share one.
    const a = generatedLifecycle(3);
    const b = generatedLifecycle(3);
    expect(a).toEqual({ existence: 'generated', flags: { locked: false, pinned: false, edited: false, assigned: false }, since: { epoch: 3, seq: 0 } });
    expect(b).toEqual(a);
    expect(b).not.toBe(a);
    expect(b.flags).not.toBe(a.flags);
    expect(b.since).not.toBe(a.since);
    const s = run(5, { size: {}, site: { relief: 'plain' } }, 'TOWN', 3).t;
    const u = run(6, { size: {}, site: { relief: 'plain' } }, 'TOWN', 3).t;
    expect(u.lifecycle).toEqual(s.lifecycle);
    expect(u.lifecycle).not.toBe(s.lifecycle);
    for (const l of [a, s.lifecycle]) {
      expect(Object.isFrozen(l)).toBe(false);
      expect(Object.isFrozen(l.flags)).toBe(false);
      expect(Object.isFrozen(l.since)).toBe(false);
    }
  });

  it("stamps the record with @plat/model's one lifecycle builder: −0 written as 0, an unlawful epoch thrown", () => {
    // Hardening S2, Q87: both raw doors and the stage stamp through `@plat/model`'s `generatedLifecycle`.
    const z = run(5, { size: {}, site: { relief: 'plain' } }, 'TOWN', -0).t;
    expect(Object.is(z.lifecycle.since.epoch, 0)).toBe(true);
    const f = frame(0.2);
    const p = paramsOf('TOWN');
    const thrown = (go: () => unknown): unknown => {
      try {
        go();
      } catch (e) {
        return e;
      }
      return undefined;
    };
    for (const e of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 2 ** 53]) {
      const message = `generatedLifecycle: epoch ${String(e)} is not a whole number ≥ 0`;
      const built = thrown(() => buildTerrain({ id: 'terrain:t', key: GROUND_KEY, frame: f, params: p, epoch: e }, { relief: 'plain' }, noiseFor(5)));
      const flat = thrown(() => flatTerrain({ id: 'terrain:f', key: GROUND_KEY, frame: f, params: p, epoch: e }, 300));
      for (const x of [built, flat]) {
        expect(x).toBeInstanceOf(RangeError);
        expect((x as RangeError).message).toBe(message);
      }
    }
    // The largest whole epoch the builder takes still stamps through the raw door (the stage's stream takes a u32).
    const top = flatTerrain({ id: 'terrain:f', key: GROUND_KEY, frame: f, params: p, epoch: 2 ** 53 - 1 }, 300);
    expect(top.ok && top.value.lifecycle).toEqual(generatedLifecycle(2 ** 53 - 1));
  });
});

describe("@plat/model's lifecycle builder has one door", () => {
  const SITE_SRC = fileURLToPath(new URL('../../src/', import.meta.url));
  const NAME = 'generatedLifecycle';
  /** The export statements of a source that give out `NAME`: a declaration, a list or a rename, or `@plat/model` whole. */
  const exportsName = (text: string): string[] => {
    const sf = ts.createSourceFile('x.ts', text, ts.ScriptTarget.Latest, true);
    return sf.statements.filter((s) => {
      if (ts.isExportDeclaration(s)) {
        if (s.exportClause === undefined) return s.moduleSpecifier !== undefined && ts.isStringLiteral(s.moduleSpecifier) && s.moduleSpecifier.text === '@plat/model';
        return ts.isNamedExports(s.exportClause) && s.exportClause.elements.some((e) => e.name.text === NAME || e.propertyName?.text === NAME);
      }
      if (!ts.canHaveModifiers(s) || ts.getModifiers(s)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) !== true) return false;
      if (ts.isFunctionDeclaration(s)) return s.name?.text === NAME;
      return ts.isVariableStatement(s) && s.declarationList.declarations.some((d) => d.name.getText(sf) === NAME || d.initializer?.getText(sf) === NAME);
    }).map((s) => s.getText(sf));
  };

  it('no file of packages/site/src exports it: whoever stamps a record imports it from @plat/model', () => {
    const files = readdirSync(SITE_SRC, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.ts')).sort();
    const texts = files.map((f) => ({ f, text: readFileSync(`${SITE_SRC}${f}`, 'utf8') }));
    expect(texts.flatMap(({ f, text }) => exportsName(text).map((s) => `${f}: ${s}`))).toEqual([]);
    // the reading is not empty: the three files that stamp a record import the name, each from @plat/model
    const users = texts.filter(({ text }) => text.includes(`${NAME}(`));
    expect(users.map(({ f }) => f)).toEqual(['hydro/strategy.ts', 'terrain/heightfield.ts', 'water/faces.ts']);
    for (const { f, text } of users) expect(text, f).toMatch(/^import \{[^}]*\bgeneratedLifecycle\b[^}]*\} from '@plat\/model';$/m);
  });

  it('the reading sees a planted export in each form, and no import or mention', () => {
    for (const planted of [
      `export { ${NAME} };`,
      `export { ${NAME} } from '@plat/model';`,
      `export { ${NAME} as stampOf } from '@plat/model';`,
      `export { stamp as ${NAME} };`,
      `export function ${NAME}(epoch: number) { return epoch; }`,
      `export const ${NAME} = (epoch: number) => epoch;`,
      `export const stampOf = ${NAME};`,
      "export * from '@plat/model';",
    ]) expect(exportsName(`const a = 1;\n${planted}\n`), planted).toEqual([planted]);
    expect(exportsName(`import { ${NAME} } from '@plat/model';\n// export { ${NAME} };\nexport const a = ${NAME}(0);\nexport * from './types.js';\n`)).toEqual([]);
  });
});

describe('S1 (1)\'s heightfield mechanism (§4.2 S1 (1))', { timeout: 60_000 }, () => {
  const params = paramsOf('TOWN');
  const f = frame(1.5, 1.25);
  const build = (relief: 'plain' | 'rolling' | 'hilly' | 'mountainous', p = params, key = [4, 3, 2, 1]): Terrain => terrainOf(f, { relief }, p, key).terrain;

  it('scales the fBm by the relief class\'s amplitude: one noise, the spread in the table\'s ratio', () => {
    const spread: number[] = [];
    for (const relief of ['plain', 'rolling', 'hilly', 'mountainous'] as const) {
      const { min, max } = extremes(build(relief).heightCm);
      spread.push(max - min);
      expect(max).toBeLessThanOrEqual(params.amplitudeCm[relief] * 1.05);
      expect(min).toBeGreaterThanOrEqual(-params.amplitudeCm[relief] * 0.05);
    }
    for (let k = 1; k < 4; k += 1) expect(spread[k]).toBeGreaterThan(spread[k - 1]);
    expect(spread[3] / spread[0]).toBeCloseTo(1500 / 20, 0);
  });

  it('adds the fine octave inside the frame (the built extent at S1) only: the margin is the coarse grid\'s bilinear refinement', () => {
    const fine = build('mountainous');
    const coarse = build('mountainous', { ...params, fineOctaves: 0 });
    const halfW = f.widthCm / 2;
    const halfH = f.heightCm / 2;
    let insideDiffer = 0;
    let inside = 0;
    for (let j = 0; j < fine.rows; j += 1) {
      const y = fine.originY + (j + 0.5) * fine.cellCm;
      for (let i = 0; i < fine.cols; i += 1) {
        const x = fine.originX + (i + 0.5) * fine.cellCm;
        const c = j * fine.cols + i;
        if (Math.abs(x) < halfW && Math.abs(y) < halfH) {
          inside += 1;
          if (fine.heightCm[c] !== coarse.heightCm[c]) insideDiffer += 1;
        } else {
          expect(fine.heightCm[c]).toBe(coarse.heightCm[c]);
        }
      }
    }
    expect(insideDiffer).toBeGreaterThan(inside * 0.8);
  });

  it('the margin is the bilinear refinement of fBm on the 32 m coarse grid from the raster\'s corner, at the base wavelength', () => {
    const t = build('mountainous', { ...params, fineOctaves: 0 });
    const ns = noiseStream(streamFromKey([4, 3, 2, 1]), params.shape, params.octaves + params.fineOctaves);
    if (!ns.ok) throw new Error(ns.detail);
    const perCm = 1 / (BASE_WAVELENGTH_M * 100);
    const G = params.baseGridCm;
    const node = (k: number, l: number): number => fbm((t.originX + k * G) * perCm, (t.originY + l * G) * perCm, params.octaves, ns.value);
    let checked = 0;
    for (let j = 0; j < t.rows; j += 7) {
      for (let i = 0; i < t.cols; i += 5) {
        const x = t.originX + (i + 0.5) * t.cellCm;
        const y = t.originY + (j + 0.5) * t.cellCm;
        const gx = (x - t.originX) / G;
        const gy = (y - t.originY) / G;
        const k = Math.floor(gx);
        const l = Math.floor(gy);
        const u = gx - k;
        const v = gy - l;
        const n = (1 - v) * ((1 - u) * node(k, l) + u * node(k + 1, l)) + v * ((1 - u) * node(k, l + 1) + u * node(k + 1, l + 1));
        const want = (params.amplitudeCm.mountainous / 2) * (n + 1);
        expect(Math.abs(t.heightCm[j * t.cols + i] - want)).toBeLessThanOrEqual(0.5 + 1e-6);
        checked += 1;
      }
    }
    expect(checked).toBeGreaterThan(1000);
  });

  it('fades the fine octave in over one coarse cell inside the frame\'s edge, so the raster has no seam there', () => {
    const fine = build('mountainous');
    const coarse = build('mountainous', { ...params, fineOctaves: 0 });
    const halfW = f.widthCm / 2;
    for (let j = 0; j < fine.rows; j += 1) {
      const y = fine.originY + (j + 0.5) * fine.cellCm;
      if (Math.abs(y) > f.heightCm / 2 - 3200) continue;
      for (let i = 0; i < fine.cols; i += 1) {
        const x = fine.originX + (i + 0.5) * fine.cellCm;
        const d = halfW - Math.abs(x);
        if (d > 0 && d < 3200) {
          // The fine octave's whole share is gain⁵ of the coarse sum's normaliser at most: here a fraction d ÷ 3 200 of it.
          const bound = (params.amplitudeCm.mountainous / 2) * (0.5 ** 5 / 1.9375) * (d / 3200) + 1;
          expect(Math.abs(fine.heightCm[j * fine.cols + i] - coarse.heightCm[j * fine.cols + i])).toBeLessThanOrEqual(bound);
        }
      }
    }
  });

  it('reads the table\'s octaves and shape: five coarse octaves and one fine, lacunarity 2, gain ½, the coarse grid 32 m', () => {
    expect([params.octaves, params.fineOctaves, params.shape, params.baseGridCm]).toEqual([5, 1, { lacunarity: 2, gain: 0.5 }, 3200]);
    const other = build('hilly', { ...params, shape: { lacunarity: 2.2, gain: 0.45 } });
    expect(bytes(other).equals(bytes(build('hilly')))).toBe(false);
    // The draws: (5 + 1) octaves × 257 uniforms, whatever the shape.
    const a = streamFromKey([4, 3, 2, 1]);
    buildTerrain({ id: 'terrain:t', key: GROUND_KEY, frame: f, params, epoch: 0 }, { relief: 'plain' }, a);
    const b = streamFromKey([4, 3, 2, 1]);
    for (let i = 0; i < 6 * 257; i += 1) b.float01();
    expect(a.u32()).toBe(b.u32());
  });
});
