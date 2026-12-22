// node near.mjs kind index seed : every candidate tried by the arena ladder on the exact edge ("A TRY") and by the plan ("P TRY") on one stress face (debug)
import { err, ok, type FaceId, type Overlay } from '@plat/kernel';
import { exactRegionOfFace } from '../../../packages/kernel/src/arr/kerbExact.js';
import { runS8 } from '@plat/layout';
import { faceDistrict } from '../bentcut/district.js'; import { faceAt } from '../bentcut/faces.js'; import { districtSeed } from '../bentcut/runs.js';
import { FAST_X } from './geo2.js'; import { newTimes, serial } from './stage.js'; import { writeChains } from './write1.js';
const [kind, i, seed] = [process.argv[2] as never, Number(process.argv[3]), Number(process.argv[4])]; const G = globalThis as any; const face = faceAt(kind, i, seed); const mk = () => faceDistrict(face.polygon, districtSeed(kind, seed, i), {}); const NO = {} as never;
G.__eyLog = true; G.__eyKerb = (o: Overlay, f: FaceId, w: never) => { const r = exactRegionOfFace(o.plat, f, w); return r.ok ? ok(r.value.region) : err(r.code, r.detail); };
console.log('== arena'); runS8(mk().input, NO); G.__eyKerb = undefined; console.log('== plan'); serial(mk().input, NO, newTimes(), FAST_X, writeChains, (_w, plan) => { G.__eyLog = false; console.log('LANES', JSON.stringify(plan.lanes.map((l) => l.pts))); });
