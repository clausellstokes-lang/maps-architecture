// Hardening round S2 (L15, note N5): an own-key enumeration read through a value's `.constructor`, which is Object.
declare const name: 'keys';
export function f(o: Record<string, number>, x: any): unknown[] {
  const { entries } = x.constructor; // planted: keyEnumeration
  const { ['values']: v, ...rest } = x?.constructor as ObjectConstructor; // planted: keyEnumeration, ownerAsValue
  return [
    ({}).constructor.keys({ b: 1 }), // planted: keyEnumeration
    x['constructor'].values(o), // planted: keyEnumeration
    (o.constructor as any)?.getOwnPropertyNames(o), // planted: keyEnumeration
    x.constructor[name](o), // planted: computedMember
    entries(o), v, rest,
  ];
}
