// Every sort passes a comparator; a function named sort and other methods are not sorts.
declare function sort(xs: number[]): number[];
const byValue = (a: number, b: number): number => a - b;
declare function comparatorOf(key: string): (a: number, b: number) => number;
export function f(xs: number[], ys: Float64Array): number[] {
  xs.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  ys.sort(byValue);
  xs?.sort(byValue);
  (xs as number[]).sort(byValue);
  xs.sort(comparatorOf('id')); // a call, a member and a function expression are accepted (hardening round S2)
  xs.sort({ byValue }.byValue);
  xs.sort(function (a, b) { return a - b; });
  return [...xs.toSorted(byValue), ...sort(xs)];
}
