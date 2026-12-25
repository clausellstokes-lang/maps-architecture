// Hardening round S2 (L15, note N5): reads of `.constructor` that list no key — its name, as model/src/digest/encode.ts
// reads it, a comparison, another member, a construction — and an enumeration's name on another object.
export function f(x: { constructor?: { name?: string } }, C: unknown, m: Map<string, number>, a: any): unknown[] {
  const { name } = a.constructor;
  return [x.constructor?.name, x.constructor === C, a.constructor.of(1), new a.constructor(2), m.keys(), a.keys, name];
}
