// M0-d-08: the time-dilation shim (§6.5 (9): "the golden suite under a shim that scales every clock read × 10 and × 0.1
// gives byte-identical per-stage digests"; §5.1 (5): wall-clock time is read only by the worker host, never by a model
// package). The shim's own contract, the bar on the kernel fixtures, and the negative control: a batch whose output
// follows a clock (a time-budgeted rung) is caught.
import { describe, expect, it, vi } from 'vitest';
import { insertChain, type Overlay } from '@plat/kernel';
import {
  DILATION_FACTORS,
  dilationCompare,
  determinismPoint as lp,
  fixtureSpec,
  framedArena,
  withDilation,
  withDilationCounted,
  type DeterminismSequence,
} from '@plat/testkit';
import { constructiveSequences, CROWDED, KERNEL_SEQUENCES, partitionerSequence } from './support.js';

// The bars run every fixture through several runs each: more than vitest's default 5 s per test.
vi.setConfig({ testTimeout: 180_000 });

/** Spins until the (possibly dilated) clock has advanced `ms`, returning how many spins that took. */
function spin(read: () => number, ms: number): number {
  const t0 = read();
  let n = 0;
  while (read() - t0 < ms) n++;
  return n;
}

// Hardening round S2 (Q153): no assertion of this file compares two real-time durations, or a duration with a bound,
// that a preemption can break. A claim about how the shim scales time is read either on a BASE CLOCK the test controls
// (`withBaseClock`: `performance.now`, `Date.now` and `process.hrtime.bigint` replaced by a counter before the shim
// captures them, put back after — the shim scales whatever clock it finds, its own design, so no export changes) and is
// then exact, or against the true clocks read immediately before and after the dilated reads (a BRACKET), with a
// tolerance derived from the clock's granularity. Round S3 (Q214 (a)) holds every clock's start, nesting, the hrtime
// borrow and the wall clock's floor by the same two forms.

/** The true clocks, captured before any shim of this file replaces them (`Date.now` and `hrtime.bigint` are static). */
const TRUE_PERF = performance.now.bind(performance);
const TRUE_DATE = Date.now.bind(Date);
const TRUE_HR = process.hrtime.bigint.bind(process.hrtime);

/** A real-time busy wait on the true clock — real time passing that no base clock of `withBaseClock` sees. */
function realWait(ms: number): void {
  const end = TRUE_PERF() + ms;
  while (TRUE_PERF() < end);
}

/**
 * A test-side base clock: `t` (ms, a whole number) is the moment all three clocks answer; each `performance.now` read
 * then advances it by `step` (a read of the other two never does).
 */
interface BaseClock {
  t: number;
  step: number;
}

/**
 * Runs `fn` with the clocks the shim captures answered by one base clock the test controls — `performance.now` (ms, an
 * own property shadowing the prototype's method, as the shim installs its own), `Date.now` (ms) and
 * `process.hrtime.bigint` (the same moment in ns) — installed before any shim inside `fn` captures them, and put back
 * afterwards whatever `fn` does.
 */
function withBaseClock<T>(fn: (clock: BaseClock) => T, start = 1000, step = 0): T {
  const clock: BaseClock = { t: start, step };
  const undo: (() => void)[] = [];
  const answer = (host: object, key: string, value: () => number | bigint): void => {
    const had = Object.getOwnPropertyDescriptor(host, key);
    Object.defineProperty(host, key, { configurable: true, writable: true, value });
    undo.push(() => {
      if (had === undefined) Reflect.deleteProperty(host, key);
      else Object.defineProperty(host, key, had);
    });
  };
  try {
    answer(performance, 'now', () => {
      const v = clock.t;
      clock.t += clock.step;
      return v;
    });
    answer(Date, 'now', () => clock.t);
    answer(process.hrtime, 'bigint', () => BigInt(clock.t) * 1_000_000n);
    return fn(clock);
  } finally {
    for (const put of undo) put();
  }
}

/** The three true clocks at one moment: performance (ms), the wall clock (integer ms), hrtime (ns). */
function trueClocks(): { p: number; d: number; h: bigint } {
  return { p: TRUE_PERF(), d: TRUE_DATE(), h: TRUE_HR() };
}

describe('withDilation: every clock the host layer reads, scaled (§6.5 (9))', () => {
  it('the factors are × 10 and × 0.1', () => {
    expect(DILATION_FACTORS).toEqual([10, 0.1]);
  });

  it('performance.now, Date.now, new Date(), Date(), process.hrtime and hrtime.bigint run × factor', () => {
    // Each dilated clock's start reads lie between the true clocks' reads a0 and a1, its end reads between b0 and b1, so
    // its elapsed reading v is factor × (true time between its own two reads), and that true time lies between
    // (b0 − a1) and (b1 − a0) — whatever the scheduler does anywhere in the run (Q153: the old form compared v with the
    // true time of the WHOLE call, install and restore included, and failed under a 40 ms preemption outside v's window).
    // Granularity, per clock: performance.now — doubles below 2^31 ms (ulp 2^-21 ms), each dilated read t0 + (t − t0) ×
    // factor ≤ 2 roundings, the difference and the bracket's product ≤ 2 more: ≤ 8 ulp = 2^-18 ms. Date.now / new
    // Date() — every dilated read is floored to an integer ms: the difference of two floors is within 1 ms of the exact
    // one, plus ≤ 8 ulp at the wall clock's magnitude (< 2^42 ms, ulp 2^-10 ms): 1 + 2^-7 ms. hrtime — each dilated read
    // is rounded to an integer ns: 1 ns = 1e-6 ms for the difference, plus the ns → ms conversion's rounding: 2e-6 ms.
    const EPS = { p: 2 ** -18, d: 1 + 2 ** -7, h: 2e-6 };
    for (const factor of [10, 0.1]) {
      const r = withDilation(factor, () => {
        const a0 = trueClocks();
        const p0 = performance.now();
        const d0 = Date.now();
        const h0 = process.hrtime.bigint();
        const hr0 = process.hrtime();
        const wall0 = Date.now();
        const a1 = trueClocks();
        // Wait 40 ms of true time, measured by spinning on the dilated performance clock for 40 × factor ms.
        spin(() => performance.now(), 40 * factor);
        const b0 = trueClocks();
        const v = {
          p: performance.now() - p0,
          d: Date.now() - d0,
          h: Number(process.hrtime.bigint() - h0) / 1e6,
          hr: ((): number => {
            const [s, ns] = process.hrtime(hr0);
            return s * 1e3 + ns / 1e6;
          })(),
          newDate: new Date().getTime() - wall0,
          call: typeof Date(),
        };
        const b1 = trueClocks();
        return { v, a0, a1, b0, b1 };
      });
      const { v, a0, a1, b0, b1 } = r;
      expect(b1.p).toBeLessThan(2 ** 31); // the performance granularity's premise
      expect(b1.d).toBeLessThan(2 ** 42); // the wall clock's
      // The spin's 40 × factor dilated ms lie inside [a1, b0]: at least 40 true ms (so the lower bounds below bite).
      expect(b0.p - a1.p).toBeGreaterThanOrEqual(40 - EPS.p / factor);
      const ms = (x: bigint): number => Number(x) / 1e6;
      const bracket = {
        p: [b0.p - a1.p, b1.p - a0.p],
        d: [b0.d - a1.d, b1.d - a0.d],
        h: [ms(b0.h - a1.h), ms(b1.h - a0.h)],
      } as const;
      const checks: [string, number, keyof typeof bracket][] = [
        ['performance.now', v.p, 'p'],
        ['Date.now', v.d, 'd'],
        ['hrtime.bigint', v.h, 'h'],
        ['hrtime', v.hr, 'h'],
        ['new Date()', v.newDate, 'd'],
      ];
      for (const [name, got, k] of checks) {
        const [lo, hi] = bracket[k];
        expect(got, `${name} × ${factor}`).toBeGreaterThanOrEqual(lo * factor - EPS[k]);
        expect(got, `${name} × ${factor}`).toBeLessThanOrEqual(hi * factor + EPS[k]);
      }
      expect(v.call).toBe('string');
    }
  });

  it('a dated Date is untouched; the clocks start near the true time', () => {
    const r0 = trueClocks();
    withDilation(10, () => {
      const p = performance.now();
      const h = process.hrtime.bigint();
      expect(new Date(0).getTime()).toBe(0);
      expect(new Date(2026, 0, 1).getFullYear()).toBe(2026);
      const now = Date.now();
      const made = new Date().getTime();
      const r1 = trueClocks();
      // The shim anchors each clock at its install, at a true instant A in [r0, r1]; a dilated read at true R in [A, r1]
      // is A + (R − A) × 10, so it lies in [r0, r1 + 9 (r1 − r0)] whatever time the scheduler takes between the reads.
      const hi = { p: r1.p + 9 * (r1.p - r0.p), d: r1.d + 9 * (r1.d - r0.d), h: r1.h + 9n * (r1.h - r0.h) };
      // performance.now: the × factor test's 2^-18 ms (8 ulp of doubles below 2^31 ms: the dilated read's three roundings
      // and the bracket's three are fewer; the premise asserted on the largest value). A clock anchored at 0 would read
      // 10 R, above the bracket by 9 r0, the whole time since the process began.
      expect(hi.p).toBeLessThan(2 ** 31);
      expect(p, 'performance.now').toBeGreaterThanOrEqual(r0.p - 2 ** -18);
      expect(p, 'performance.now').toBeLessThanOrEqual(hi.p + 2 ** -18);
      // hrtime.bigint: whole ns throughout (the shim's product is a whole number below 2^53), so exact.
      expect(h, 'hrtime.bigint').toBeGreaterThanOrEqual(r0.h);
      expect(h, 'hrtime.bigint').toBeLessThanOrEqual(hi.h);
      // The wall clock (integer ms): a dilated read is ⌊A + (R − A) × 10⌋, exact in doubles (integers below 2^53), so
      // with no tolerance (Q153: the old form bounded |Date.now() − new Date()| by 1000, which a 100 ms preemption
      // between the two reads broke at × 10).
      for (const t of [now, made]) {
        expect(t).toBeGreaterThanOrEqual(r0.d);
        expect(t).toBeLessThanOrEqual(hi.d);
      }
      expect(made).toBeGreaterThanOrEqual(now);
      expect(new Date() instanceof Date).toBe(true);
      expect(Date.UTC(2026, 0, 1)).toBe(1767225600000);
    });
  });

  it('restores every clock on return, on a throw and when a promise settles; nests', async () => {
    const before = [performance.now, Date, Date.now, process.hrtime, process.hrtime.bigint];
    const same = (): void => {
      expect([performance.now, Date, Date.now, process.hrtime, process.hrtime.bigint]).toEqual(before);
      expect(Object.hasOwn(performance, 'now')).toBe(false);
    };
    withDilation(10, () => 1);
    same();
    expect(() => withDilation(10, () => {
      throw new Error('boom');
    })).toThrow('boom');
    same();
    const v = await withDilation(0.1, async () => {
      await new Promise((r) => setTimeout(r, 5));
      expect(Date).not.toBe(before[1]);
      return 7;
    });
    expect(v).toBe(7);
    same();
    await expect(withDilation(10, () => Promise.reject(new Error('later')))).rejects.toThrow('later');
    same();
    // Nested: × 10 inside × 10 runs × 100, on every clock. Read on a base clock the test controls (Q153: the old form
    // divided a × 100 reading of a spin by a × 10 reading of the whole outer body, a ratio of 10 only if no true time
    // passed outside the spin, and a 2 ms preemption brought it under its bound of 5): 2 ms of base time is 200 ms to
    // the inner clocks and 20 ms to the outer ones, exactly (integers in doubles; whole ns in hrtime's bigint); true time
    // passing anywhere in between moves none of them.
    const read = () => ({ p: performance.now(), d: Date.now(), h: process.hrtime.bigint() });
    type Reading = ReturnType<typeof read>;
    const since = (a: Reading, b: Reading): Reading => ({ p: b.p - a.p, d: b.d - a.d, h: b.h - a.h });
    const all = (ms: number): Reading => ({ p: ms, d: ms, h: BigInt(ms) * 1_000_000n });
    const nested = withBaseClock((clock) =>
      withDilation(10, () => {
        const t0 = read();
        realWait(3);
        const inner = withDilation(10, () => {
          const s0 = read();
          realWait(3);
          clock.t += 2;
          const s1 = read();
          realWait(3);
          return { elapsed: since(s0, s1), again: since(s1, read()) };
        });
        realWait(3);
        const mid = since(t0, read());
        clock.t += 1;
        return { inner, mid, outer: since(t0, read()) };
      }),
    );
    // The inner clocks ran × 100 of the base, the outer × 10 while the inner were installed and after they were restored.
    expect(nested).toEqual({ inner: { elapsed: all(200), again: all(0) }, mid: all(20), outer: all(30) });
    same();
  });

  it('process.hrtime(prev) borrows a second exactly when the nanosecond field is below prev’s', () => {
    withBaseClock((clock) => {
      withDilation(10, () => {
        clock.t += 10; // 2 500 ms + 10 ms × 10 = 2 600 ms
        expect(process.hrtime()).toEqual([2, 600_000_000]);
        expect(process.hrtime([1, 900_000_000]), 'below: a borrow').toEqual([0, 700_000_000]);
        expect(process.hrtime([1, 600_000_000]), 'equal: none').toEqual([1, 0]);
        expect(process.hrtime([1, 100_000_000]), 'above: none').toEqual([1, 500_000_000]);
      });
    }, 2500);
  });

  it('the dilated Date.now is floored to a whole millisecond, as the host’s is', () => {
    // On a base clock: the true clock's whole readings are whole × 10 with or without the floor, and × 0.1 whenever the
    // elapsed time is a multiple of 10 ms. 1 000.7 and 1 001.3 tell the floor from no rounding and from the nearest.
    const after = (factor: number, ms: number): number =>
      withBaseClock((clock) =>
        withDilation(factor, () => {
          clock.t += ms;
          return Date.now();
        }),
      );
    expect([after(10, 7), after(0.1, 7), after(0.1, 13)]).toEqual([1070, 1000, 1001]);
  });

  it('counts the clock reads it answered, and refuses a factor that is not finite and > 0', () => {
    const d = withDilationCounted(10, () => {
      performance.now();
      Date.now();
      void new Date();
      void Date();
      process.hrtime();
      process.hrtime.bigint();
      void new Date(5);
      return 'x';
    }) as { value: string; reads: number };
    expect(d).toEqual({ value: 'x', reads: 6 });
    for (const bad of [0, -1, Number.NaN, Infinity]) expect(() => withDilation(bad, () => 1)).toThrow(/finite number > 0/);
  });
});

/** The bar's fixtures: M0-a-06's sequences, the crowded declared batches, M0-a-07's partitioners, the constructive arenas. */
function barFixtures(): DeterminismSequence[] {
  return [...KERNEL_SEQUENCES, ...CROWDED, partitionerSequence(), ...constructiveSequences(1)];
}

describe('the bar: time dilation × 10 and × 0.1 on the kernel fixtures gives byte-identical digests (§16 M0 (d))', () => {
  it('every batch of every fixture: identical outcome digests, and the kernel read no clock', () => {
    const fx = barFixtures();
    expect(fx.length).toBeGreaterThan(90);
    let batches = 0;
    for (const s of fx) {
      const r = dilationCompare(s);
      expect(r.divergence, s.name).toBeNull();
      expect(r.identical).toBe(true);
      expect(r.factors).toEqual([10, 0.1]);
      // §5.1 (5): nothing the kernel ran read a clock — the shim answered no read at either factor.
      expect(r.reads, s.name).toEqual([0, 0]);
      expect(r.digests).toHaveLength(s.batches.length);
      for (const d of r.digests) expect(d).toMatch(/^[0-9a-f]{32}$/);
      batches += r.digests.length;
    }
    expect(batches).toBeGreaterThan(250);
  });
});

describe('the negative control: an output that follows the clock is caught', () => {
  /** A planted time-budgeted rung: the chain's far end moves with the work done inside a 3 ms budget. */
  function clocked(): DeterminismSequence {
    return {
      name: 'planted clock-budgeted rung',
      arena: () => framedArena(0, 0, 4000, 4000),
      batches: [
        {
          name: 'L1 chain whose end follows the work done in a 3 ms budget',
          build: () => ({
            spec: fixtureSpec(1),
            fn: (o: Overlay) => {
              const n = spin(() => performance.now(), 3);
              const x = 500 + Math.min(3000, Math.floor(Math.log2(n + 1) * 150));
              return insertChain(o, [lp(500, 2000), lp(x, 2500)], [{ role: 'way', entity: 'way:clock' }], 'mandatory');
            },
          }),
        },
      ],
    };
  }

  // Q153: the planted rung's spin count is read on a base clock that advances 1 ms per read, so its output is exact
  // under each factor (the true clock's count varied with the machine's load, and the control's catch with it): two
  // spins undilated, none at × 10 (one read already passes the 3 ms budget), 29 at × 0.1.
  const stepping = <T>(fn: () => T): T => withBaseClock(() => fn(), 1000, 1);

  it('the planted rung reads the clock: its spin count follows the factor exactly', () => {
    const count = (f: number | null): number =>
      stepping(() => (f === null ? spin(() => performance.now(), 3) : withDilation(f, () => spin(() => performance.now(), 3))));
    expect([count(null), count(10), count(0.1)]).toEqual([2, 0, 29]);
  });

  it('dilationCompare reports the divergence and the reads', () => {
    const r = stepping(() => dilationCompare(clocked()));
    expect(r.identical).toBe(false);
    expect(r.divergence?.run).toMatch(/^dilation × /);
    expect(r.divergence?.batch).toBe('L1 chain whose end follows the work done in a 3 ms budget');
    expect(r.reads[0]).toBeGreaterThan(0);
    expect(r.reads[1]).toBeGreaterThan(0);
  });

  it('each factor is compared on its own: × 10 alone and × 0.1 alone each catch it', () => {
    for (const f of [10, 0.1]) {
      const r = stepping(() => dilationCompare(clocked(), [f]));
      expect(r.identical, `× ${f}`).toBe(false);
      expect(r.divergence?.run).toBe(`dilation × ${f}`);
      expect(r.factors).toEqual([f]);
    }
  });
});
