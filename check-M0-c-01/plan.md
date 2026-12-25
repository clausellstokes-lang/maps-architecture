# check/M0-c-01-close-s15 — probe plan (written before any author note, mutant script or self-check line was read)
Read so far: the brief, src/siting/{routes,course,slice}.ts whole, types.ts and gates.ts in part, test/siting/support.ts, radius.test.ts,
course.test.ts's head, the titles of apart/course/fwall tests. Gates in the tree: install 0, lint 0, build 0, landed:verify ok, scan 0 unreviewed (gates/).

## Own probes (script probe/*.mts, run on the tree by tsx --conditions=plat-source)
- A (LINE 1 geometry): own picks at other angles/seeds than the tests' on a flat small site: end = rimAtBearing of the nucleus bearing;
  a 500 m floor case; flat CITY 11..20 with rings 2/1.6: outer courses within 5 degrees of an axis (law: no pile on the axes).
- B (LINE 1 twins): random small sites of own seeds, flat and tilted: no two gates <= 100 m; flat CITY 21..30 cell 0 against 100 where no pair
  stands that near: digest equal.
- C (LINE 2 laws, own reading, on towns the tests do not use: relief-60 and river through S1+S3, cones and tilted small sites of other seeds):
  each route a simple lattice path, ends kept, crosses the selection once at gates[i].routeIndex on gates[i].edge, cost = the lattice's sum,
  no water edge its solved course had not, report.nearCm = own measure of the whole route, fieldT(solvedRoutes) = slice.field, selection and
  gates of solvedRoutes = slice's; near length and turn-backs never above the solved course's (per part).
- D (ruling (1)(b)): the builder's figures for the three bars that are no law, one town each, re-measured.
- E (census): a third of the builder's towns re-derived on the tree and compared with its store; 40 towns of my own seeds; refusals classed.
  relief-60 default 95 at CITY: the same outcome on the tree and on the base.
- F: API frozen (index.ts against the base mirror), owns (landed record paths), choices row C-0603, CLEAN-ROOM row L-1106, notes section.

## Mutants (targeted, about forty; mirrors m1 m2 m3; first the test files that pin the line, a survivor then against the whole siting folder)
LINE 1: M01 apartM read as one point; M02 drop without a redraw; M03 fallback at tried+1; M04 the redraw's spacing left out; M05 the first
best offered again; M06 all rim nodes as targets of the second search; M07 1.5 for 2.5; M08 the 500 m floor dropped; M09 whole cost compared;
M10 bearing from the frame's corner; M11 rerouteOutside to all rim nodes; M12 `<` for `<=` in coincidence; M13 inward nodes left open in the
second search; M15 the radius taken beside a requested bearing; M16 the second search not charged; M17 a cut second search refuses the route;
M18 bearing of the first course reported; M19 cost of the first course reported; M20 the deck rule without the nucleus; M21 360/n for 180/n;
M22 spacing measured from the earlier gate only; M24 a fourth re-draw; M25 no fallback to all rim nodes in rerouteOutside; M26 slice passes no nucleus.
LINE 2: K01 solvedRoutes = the new courses; K02 a node twice let through; K03 bound not scaled; K04 price in flat metres; K05 the turn at the
gate's edge not counted; K06 60 degrees priced; K07 near without the 100 m along; K08 outer part allowed inside; K09 water edges open; K10 the
worst kept; K11 180 degrees at a price; K12 no weight beside the boundary; K13 no share for a standing street; K14 laid in list order;
K15 routeIndex not renewed; K16 pickAt not renewed; K17 cost not summed anew; K18 no limit on the search; K19 one price only; K20 a clean
course searched all the same; K21 the searches not charged to route.nodes; K22 nearCm of the outer part only; K23 inner part allowed outside.
