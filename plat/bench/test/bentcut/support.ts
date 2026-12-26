// The bent cut's test support: S8's input with the ladder on the arena in the place of its registered fabric, for a test that
// reads that ladder's count of kernel calls or runs a stage that is not S8's own (M0-b-03, hardening round S13).
import { BENT_CUT, BentCutFabric, type S8Input } from '@plat/layout';

export const ARENA: Pick<S8Input, 'fabrics'> = { fabrics: new Map([[BENT_CUT, BentCutFabric]]) };
