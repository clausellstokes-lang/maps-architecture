// THE TEST-SIDE SHADOW of the served reads (M0-a-09 hardening round S22, line 1; round S20's `setExactShadow` of the deleted
// arr/kerbExact.ts, moved here with its record and observer types renamed): per served read (`readKerb`), X — §3.7's exact
// kerb, arr/kerb.ts `exactRegionOfRead` — is computed beside it on the read's own face record and handed to an observer with
// the served outcome. It sits on the kernel's one read hook (kerb.ts `setReadShadow`), writes nothing and serves nothing;
// no kernel module installs a hook, so it exists in test and probe processes alone (the `anyBuild` option, which forced it
// into a production build, is gone with the module). It loads WITHOUT vitest (the CITY runner is a tsx process).
import type { FaceId, Plat } from '../../../src/arena/index.js';
import { exactRegionOfRead, setReadShadow, type readFace, type LastRead, type ReadShadow, type Spine } from '../../../src/arr/kerb.js';
import type { Ring } from '../../../src/arr/winding.js';
import type { KernelResult } from '../../../src/num/index.js';
import type { LatticePoint } from '../../../src/types/index.js';

/** What the shadow hands its observer per served read (round S20): the served read, X beside it, and the two times. */
export interface ShadowRead {
  /** The arena the read was made on, at the moment its served outcome is fixed (read it; never write it). */
  readonly p: Plat;
  readonly face: FaceId;
  /** The served read's own face record (readFace's, with the caller's cache and flag). */
  readonly f: ReturnType<typeof readFace>;
  readonly vertexContacts: boolean;
  /** The construction's region (KerbRead.region's source) as the read fixed it, its warnings included. */
  readonly construction: KernelResult<Ring[]>;
  /** The splits read on it (KerbRead.kerb and .splits' source); null where the construction refused. */
  readonly sp: KernelResult<{ rings: Ring[]; splits: LatticePoint[][] }> | null;
  /** The served outcome as readKerb returns it: its region and kerb, or its refusal. */
  readonly served: { readonly ok: true; readonly region: readonly Ring[]; readonly rings: readonly Ring[] } | { readonly ok: false; readonly code: string; readonly detail: string };
  /** The spines the construction read with (its census's reaching ones added). */
  readonly spines: ReadonlyMap<string, Spine>;
  /** The census's reaching keys, where the face had vertex-only contacts. */
  readonly reaching: readonly string[] | null;
  readonly faithful: LastRead['faithful'];
  readonly restaged: boolean;
  /** The served read's warning codes, in order. */
  readonly warnings: readonly string[];
  /** X and its key, or X's refusal (a value, never a throw). */
  readonly exact: KernelResult<{ key: string; region: Ring[] }>;
  /** The construction's time (start → done) and X's, in the observer's clock's unit; null without a clock. */
  readonly constructionMs: number | null;
  readonly exactMs: number | null;
}

/** The shadow's observer: the caller's clock (milliseconds; none: no times) and the record sink. */
export interface ReadObserver {
  clock?: () => number;
  read(r: ShadowRead): void;
  /** Told of an exception thrown inside X before it propagates out of the read (it is rethrown, never swallowed). */
  failed?(face: FaceId, e: unknown): void;
}

/**
 * Installs (or, with null, removes) the shadow: per served read, X computed beside it on the read's own face record and
 * handed to `o` with the served outcome. Returns whether it installed. Nothing installs it at module evaluation. The shadow
 * writes nothing and serves nothing; an exception inside X or the observer propagates out of the read.
 */
export function setShadow(o: ReadObserver | null): boolean {
  if (o === null) {
    setReadShadow(null);
    return false;
  }
  const clock = o.clock;
  const starts: (number | null)[] = [];
  const shadow: ReadShadow = {
    start(): void {
      starts.push(clock === undefined ? null : clock());
    },
    done(p, face, f, vertexContacts, read, restaged, sp, last): void {
      const t1 = clock === undefined ? null : clock();
      const t0 = starts.length > 0 ? (starts.pop() as number | null) : null;
      const t2 = clock === undefined ? null : clock();
      let exact: KernelResult<{ key: string; region: Ring[] }>;
      try {
        exact = exactRegionOfRead(f, vertexContacts);
      } catch (e) {
        if (o.failed !== undefined) o.failed(face, e);
        throw e;
      }
      const t3 = clock === undefined ? null : clock();
      const k = read.k;
      const served: ShadowRead['served'] = !k.ok
        ? { ok: false, code: k.code, detail: k.detail }
        : sp === null
          ? { ok: false, code: 'E_INVARIANT', detail: 'arr: a read without its splits' }
          : !sp.ok
            ? { ok: false, code: sp.code, detail: sp.detail }
            : { ok: true, region: k.value, rings: sp.value.rings };
      o.read({
        p,
        face,
        f,
        vertexContacts,
        construction: k,
        sp,
        served,
        spines: read.spines,
        reaching: read.census === undefined ? null : read.census.reaching,
        faithful: last.faithful,
        restaged,
        warnings: k.ok ? k.warnings.map((w) => w.code) : [],
        exact,
        constructionMs: t0 === null || t1 === null ? null : t1 - t0,
        exactMs: t2 === null || t3 === null ? null : t3 - t2,
      });
    },
  };
  setReadShadow(shadow);
  return true;
}
