# The fault sheet and the lookers: what is still wrong on whole towns (2026-12-26)

Until now every fault was found by a script that looked for one thing, or by chance on a picture: the lost suburb across the river, main roads that led to no gate, two main roads side by side,
two walls a few metres apart. The one judgement at the end of the phase asks for a few hundred whole towns that run through cleanly. This work makes the instrument for it and uses it once, early.

**The tree:** wip/j3-ahead @ 260b53dd8926b94230e71494ab5ae3fd2fda1691 (the integration tree with the sources of M0-c-04 S20 and M0-c-02 S18 laid ahead). **Written:** `tools/session/towns/` (the tools, a README, the lists of towns) and
`docs/validation/whole-towns-2026-12-26/` (the results small, the report). **Nothing under plat/ is changed.** A seat may read plat/, docs/ARCHITECTURE.md, docs/M0-FIX-QUEUE.md, docs/validation/, tools/session/seat/.

## 1. The sheet

One command lays N towns and prints ONE TABLE; a second reads two such runs side by side. Take what stands in tools/session/seat/ (README there): town.mts with cmp.ts (a town by S1 to S5, S6 with `SIX=1`, to S8 with `__FULL`), j2towns.sh, whole3.sh, and the
readers besides, insides, bridgegate, doubleback, oblique, riverside, astray, ends, sharedsum, sharedwalls, watergates. Each measure has a threshold, the row of docs/M0-FIX-QUEUE.md it belongs to, and is tried on one town that has the fault and one that has not.

1. **No map:** the stage, the code, the text. 2. **The market square:** share of it in water (must be 0), its distance to the bank and to the first wall. 3. **Gates:** with no street to the square; nearer than 60 m to another; more than 10 degrees outward; off the wall's line; asked and standing, by wall.
4. **Rivers:** a wall that a river bounds: a gate at the bridge, a road over it, hectares of town beyond; a crossing longer than one and a half times the river's width; two crossings within 400 m of each other.
5. **Two walls:** nearer than 150 m without sharing a line (metres; a waist shorter than 200 m apart), pieces between them under 7 ha or without a gate in and one out. 6. **Wall corners** over 60 degrees, by cause (hill, river, gate).
7. **Main roads:** two within 45 m for over 150 m, and within 130 m for over 400 m; ends short of the map's edge; two that cross without a junction; a road over three times its straight line; one that passes a wall off a gate; metres within 45 m of a wall away from its gate; over water off a bridge.
8. **Side streets:** through a wall; not joined to the network; a dead end shorter than 12 m; two that share a stretch without a junction. 9. **Land:** held against asked, by stage (3 per cent); the share outside; open land shut in by a wall; islands; a part outside without a road.
10. **Quarters (S6):** their number against the law, the largest and the smallest against the band, land that no quarter owns, a quarter in two parts. 11. **Blocks (S8, on forty towns):** uncut land, share of blocks over 7 000 m2 (rows along a wall and loose groups counted apart), blocks without a street, slivers under 60 m2.
12. **Seconds by stage.**

**The towns:** 300 by S1 to S6: flat CITY 1 to 60, river CITY 1 to 80, relief-60 `default` 1 to 60 and `coarse` 1 to 40, relief-3000 `default` 1 to 30 and `coarse` 1 to 10, the small river frame (30 ha, 6 ha walled) 1 to 20; with the rings drawn. Forty of them to S8. The run is resumable, three or four processes.

## 2. The lookers

When the first run is through, sixty towns are drawn (12 flat, 20 river, 20 relief-60, 8 relief-3000; tools/session/seat/wholedraw.py is the pattern; 1 400 px a town, the walls red, gates dots, main roads dark, streets thin, water blue, quarters by outline) and three lookers get twenty each.
They are NOT given the list above. The question: "You know old town maps. What on this map would you call wrong or odd, and where?" For each: town, place in metres, what, why it is odd. They look at crops at a larger scale wherever something draws the eye.
Then one seat sorts: a kind the sheet already counts; a kind that is new; no fault. A new kind gets a measure, a count over the 300 towns and a proposal of class: 1 (seen on an ordinary map, no map at all, or a wrong result a later stage builds on), 2 (rare or hidden), 3 (tests, tools).

## 3. The report

`docs/validation/whole-towns-2026-12-26/README.md`, at most three pages: the table; what is new, by class, each with its count, three towns by name and place, one small picture; what the sheet cannot see; the commands. The raw lines stay out of the repository (their summary goes in).
Our own choices are not to be told as history, and no sentence says how a real town was unless a source in docs/validation/ says so.
