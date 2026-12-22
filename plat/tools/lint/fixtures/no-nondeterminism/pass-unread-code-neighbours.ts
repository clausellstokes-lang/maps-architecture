// Hardening round S2 (L15, note N5): the lawful neighbours of the names fail-unread-code.ts plants — each named only as
// a type, a local binding or a member of the same name, and the weak collections, which show no collection.
export type Held = WeakRef<object>;
export let registry: FinalizationRegistry<number> | null = null;
export const call = (g: Function): Function => g;
export function f(tree: { eval(x: number): number }, WeakRef: (o: object) => object, o: object): unknown[] {
  return [tree.eval(1), WeakRef(o), new WeakMap<object, number>().get(o), new WeakSet<object>().has(o)];
}
