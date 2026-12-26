// The 24 draws of relocate.test.ts's property, unshrunk, on one tree (argv[2] = its plat folder): what each does.
import { pathToFileURL } from 'node:url';
const root = process.argv[2]; const im = (p: string) => import(pathToFileURL(root + p).href);
const fc = (await im('/packages/testkit/node_modules/fast-check/lib/fast-check.js')).default;
const { runS8 } = await im('/packages/layout/src/index.ts');
const { arb, seedFamily } = await im('/packages/testkit/src/fuzz/index.ts');
const { districtCase } = await im('/packages/testkit/test/layout/infill-fabric/support.ts');
let i = 0; const N = Number(process.argv[3] ?? 24); let bad = 0;
fc.check(fc.property(arb.faceSet('holed', { scale: 'block' }), fc.integer({ min: 0, max: 0x7fffffff }), (face: any, seed: number) => {
  const k = i++; let c: any; try { c = districtCase(face.polygon, seed); } catch { console.log(k, 'no district'); return true; }
  let r: any; try { r = runS8(c.input, { report: undefined }); } catch (e) { bad++; console.log(k, 'THREW', (e as Error).stack?.slice(0, 1500)); return true; }
  if (!r.ok) { bad++; console.log(k, 'NOT OK', JSON.stringify(r).slice(0, 600)); return true; }
  const f = r.value.infill.report.districts.flatMap((d: any) => d.faces);
  const over = f.filter((x: any) => x.kernelCalls > 6 || x.facesAfter < 1);
  if (over.length) { bad++; console.log(k, 'COUNTS', JSON.stringify(over).slice(0, 900)); }
  else console.log(k, 'ok', f.length, 'refused', JSON.stringify(r.value.infill.report.refused).slice(0, 200));
  return true;
}), { seed: seedFamily('m0b03/fix-s1/holed-never-throws', 0) | 0, numRuns: N });
console.log('draws', i, 'bad', bad);
