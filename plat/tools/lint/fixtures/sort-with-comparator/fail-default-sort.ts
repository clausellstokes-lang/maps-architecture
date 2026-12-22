// A sort without a comparator compares string conversions; refused on every receiver (C-0125).
export function f(xs: number[], ys: Float64Array, zs?: string[]): unknown[] {
  xs.sort(); // planted: noComparator
  const a = xs.toSorted(); // planted: noComparator
  xs.sort(undefined); // planted: noComparator
  zs?.sort(); // planted: noComparator
  ys.sort(); // planted: noComparator
  // a first argument that can be seen not to be a function (hardening round S2; L15, note N5)
  xs.sort(void 0); // planted: noComparator
  xs.toSorted(null as never); // planted: noComparator
  xs.sort(undefined!); // planted: noComparator
  xs.sort('a' as never); // planted: noComparator
  xs.sort(`a` as never); // planted: noComparator
  xs.sort({} as never); // planted: noComparator
  xs.sort([] as never); // planted: noComparator
  Array.prototype.sort.call(xs); // planted: sortAsValue
  const alias = xs.toSorted; // planted: sortAsValue
  return [a, [3, 1].sort(), alias]; // planted: noComparator
}
