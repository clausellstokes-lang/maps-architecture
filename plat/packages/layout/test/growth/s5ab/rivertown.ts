// A made town at a straight river for the pins of M0-c-04 S16 (Q339, J897): 220 ha in two walls, the second 2.5 times the first, the
// river 60 m wide and 260 m east of the centre with one bridge due east. No town is to stand between the walls at the river, so both
// run along its bank and share one line there. A stream of 12 m may run through the town from the west to 1 m short of the river, so
// that both walls cross it on that line.
import { flatFixture, growthStart, mainRoadsStep, mainRoadStream, traceStep, type DeckSegment, type GrowthStage, type GrowthState, type StageBoundary } from '../../../src/index.js';
import { handBuildRiver, runSite } from '../../backbone/support.js';
import { P } from './support.js';

/** The river's near bank (cm east of the centre). */
export const BANK = 26_000;
/** The half side of the made waters: they run out of the frame of 900 ha. */
const HIGH = 152_000;
const STREAM_Y = 20_000;

export function madeTown(o: { readonly seed?: number; readonly stream?: boolean } = {}): GrowthState {
  const river = [P(BANK, -HIGH), P(BANK + 6_000, -HIGH), P(BANK + 6_000, HIGH), P(BANK, HIGH)];
  const over: DeckSegment[] = [{ id: 'bridge:0', a: P(BANK, 0), b: P(BANK + 6_000, 0) }];
  const stream = [P(-HIGH, STREAM_Y), P(BANK - 100, STREAM_Y), P(BANK - 100, STREAM_Y + 1_200), P(-HIGH, STREAM_Y + 1_200)];
  const ford: DeckSegment[] = [{ id: 'bridge:1', a: P(0, STREAM_Y), b: P(0, STREAM_Y + 1_200) }];
  const wet = o.stream === true;
  const site = flatFixture(o.seed ?? 5, { frameAreaHa: 900, walledHa: 220, rings: { walls: 2, growth: 2.5, riverLimitM: 20, between: false }, water: { faces: wet ? [river, stream] : [river], decks: wet ? [...over, ...ford] : over } });
  const run = runSite(site, {
    prepare: (k) => {
      const a = handBuildRiver(k, river, over);
      if (!wet) return a;
      const b = handBuildRiver(k, stream, ford, 'river:2');
      return { bodies: [...a.bodies, ...b.bodies], bridges: [...a.bridges, ...b.bridges] };
    },
  });
  return growthStart({ slice: run.slice, commit: run.commit, s4: run.s4, kernel: run.k, water: run.water });
}

/** Stage 2's roads, and with `wall` its wall; a refusal throws. */
export function secondStage(state: GrowthState, wall = true): GrowthStage & { boundary: StageBoundary } {
  const m = mainRoadsStep(state, 2, mainRoadStream(state.slice));
  if (!m.ok) throw new Error(`rivertown: ${m.code} ${m.detail}`);
  const t = wall ? traceStep(state, 2) : m;
  if (!t.ok) throw new Error(`rivertown: ${t.code} ${t.detail}`);
  return t.value as GrowthStage & { boundary: StageBoundary };
}
