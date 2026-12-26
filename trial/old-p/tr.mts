// tr.mts <seeds>: the made street before and after the spur cut's reading
import { town } from './made.mts';
const B = import.meta.resolve('@plat/layout').replace(/index\.ts$/, '');
const { crossingOf } = await import(B + 'backbone/graph.ts');
for (const s of process.env.S!.split(',').map(Number)) { const t: any = town(s); const p = t.routes[0].points; console.log(s, 'held', t.held, 'joined', t.joined, p.map((q: any) => `${q.at.x},${q.at.y}${q.pin ? q.pin[0] : q.held ? 'h' : ''}`).join(' '), 'meets', crossingOf(p.map((q: any) => q.at), undefined, (i: number) => p[i].held || p[i].pin, () => true)); }
const { withoutCrossings, pointKey } = await import(B + 'backbone/graph.ts');
for (const s of process.env.S!.split(',').map(Number)) { const t: any = town(s); const left = t.routes[0].points; const oth = new Set((t.routes[1]?.points ?? []).map((p: any) => pointKey(p.at))); const free = (p: any) => !oth.has(pointKey(p.at)); const fmt = (o: any) => o === null ? 'null' : o.map((q: any) => `${q.at.x},${q.at.y}${q.pin ? q.pin[0] : q.held ? 'h' : ''}`).join(' ');
 let trace: any[] = []; const clear = (a: any, b: any) => { trace.push([a.at.x, a.at.y, b.at.x, b.at.y].join()); return true; };
 console.log(s, 'A', fmt(withoutCrossings(left, clear, [], new Set(left), free)), '| B', fmt(withoutCrossings(left, () => true, [], undefined, free)), 'last', trace.slice(-2)); }
