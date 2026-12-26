import { L, B, made } from './made.mts';
const g = made({}); const key = g.key; const ar = (r: any[]) => r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a.x * b.y - b.x * a.y; }, 0) / 2;
const show = (t: string) => { const v = g.kernel.view(key, 1); for (const o of ['wall_strip:1-inner', 'wall_strip:1-outer', 'wall_strip:2-inner', 'wall_strip:2-outer']) console.log(t, o, [...v.faces()].filter((f: any) => v.owner(f) === o).map((f: any) => Math.round(v.rings(f).reduce((s: number, r: any, i: number) => s + (i ? -1 : 1) * Math.abs(ar(r)), 0) / 1e4)).join()); };
show('before'); const s = L.mainRoadStream(g.slice); L.mainRoadsStep(g, 2, s); show('roads'); const t = L.traceStep(g, 2); show('after'); console.log(JSON.stringify(t.value.shared), t.value.trace.strips.loose);
