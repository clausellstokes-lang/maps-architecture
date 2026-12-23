// Districts side by side: each worker plans whole districts; the main thread hands out worlds and takes plans back (both by structured clone),
// largest district first, and waits without its event loop (the stage is synchronous).
import { MessageChannel, receiveMessageOnPort, Worker, workerData, type MessagePort } from 'node:worker_threads';
import { Planner, type Ctx, type DistrictPlan } from './plan1.js';
import { geoNamed, type GeoName } from './geo2.js';
import { World } from './world.js';
import type { Job, Planned } from './par.js';
import { blockDepthRange } from '../../../packages/layout/src/infill/granularityBands.js';

export interface PoolTimes { sendMs: number; recvMs: number; wallMs: number; busy: number[] }
export class Pool {
  readonly ports: MessagePort[] = []; readonly sig: Int32Array; readonly ws: Worker[] = [];
  constructor(readonly n: number, file: string, readonly exact: GeoName) { this.sig = new Int32Array(new SharedArrayBuffer(4)); for (let i = 0; i < n; i += 1) { const c = new MessageChannel(); this.ws.push(new Worker(file, { workerData: { ey: true, port: c.port2, sig: this.sig, exact }, transferList: [c.port2] })); this.ports.push(c.port1); } }
  async ready(): Promise<void> { await Promise.all(this.ws.map((w) => new Promise<void>((r) => w.once('message', () => r())))); }
  plan(js: readonly Job[], T: PoolTimes): Planned[] {
    const t0 = performance.now(); const out: Planned[] = new Array(js.length); const order = js.map((_, i) => i).sort((a, b) => size(js[b]) - size(js[a]) || a - b); let next = 0; let done = 0; let quiet = t0; const busy = new Array(this.n).fill(0);
    const give = (k: number): void => { if (next >= order.length) return; const i = order[next]; next += 1; const j = js[i]; const t = performance.now(); this.ports[k].postMessage({ i, w: j.w, c: plainCtx(j) }); T.sendMs += performance.now() - t; };
    for (let k = 0; k < this.n; k += 1) give(k);
    while (done < js.length) { const seen = Atomics.load(this.sig, 0); let got = false; for (let k = 0; k < this.n; k += 1) { const t = performance.now(); const m = receiveMessageOnPort(this.ports[k]); if (m === undefined) continue; T.recvMs += performance.now() - t; got = true; if ((m.message as { error?: string }).error !== undefined) throw new Error(`a planning worker failed: ${(m.message as { error: string }).error}`); const r = m.message as { i: number; plan: DistrictPlan; w: World; ms: number }; Object.setPrototypeOf(r.w, World.prototype); out[r.i] = { w: r.w, plan: r.plan }; busy[k] += r.ms; done += 1; give(k); } if (got) quiet = performance.now(); else if (performance.now() - quiet > 60000) throw new Error('no planning worker has answered for a minute'); else Atomics.wait(this.sig, 0, seen, 1000); }
    T.wallMs = performance.now() - t0; T.busy = busy; return out;
  }
  async close(): Promise<void> { await Promise.all(this.ws.map((w) => w.terminate())); }
}
const size = (j: Job): number => { let a = 0; for (const f of j.w.faces) { const r = j.w.walk(f.outer); let s = 0; for (const h of r) { const p = j.w.org[h]; const q = j.w.org[h ^ 1]; s += j.w.vx[p] * j.w.vy[q] - j.w.vx[q] * j.w.vy[p]; } a += Math.abs(s); } return a; };
/** A context with no table row in it: the block-depth range read before it is sent. */
function plainCtx(j: Job): Ctx { const { regime, wl, ...rest } = j.c; return { ...rest, depth: blockDepthRange(j.c.bands, regime), ...(wl === undefined ? {} : { limits: new Planner(j.w, j.c).readLimits() }) } as Ctx; }
export function workerMain(): void {
  const d = workerData as { port: MessagePort; sig: Int32Array; exact: GeoName }; const geo = geoNamed(d.exact); // the tables are read before the first job
  void new Planner(new World(), { key: { layer: 'ground', part: 0 }, lineage: [1, 1], reroll: 0, seedKey: [1, 2, 3, 4], epoch: 0, prosperity: 0.5, density: 0.5, rung: 'CITY', bands: { depthM: [10, 20], frontageM: [5, 8] } as never, depth: [40, 80], walled: false, district: 'district:x', widestCm: 0 } as unknown as Ctx, geo);
  d.port.on('message', (m: { i: number; w: World; c: Ctx }) => { Object.setPrototypeOf(m.w, World.prototype); const t = performance.now(); try { const plan = new Planner(m.w, m.c, geo).run(); d.port.postMessage({ i: m.i, plan, w: m.w, ms: performance.now() - t }); } catch (e) { d.port.postMessage({ i: m.i, error: String(e) }); } Atomics.add(d.sig, 0, 1); Atomics.notify(d.sig, 0); });
}
