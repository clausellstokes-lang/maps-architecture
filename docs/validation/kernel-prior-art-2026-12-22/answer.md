**Your kernel is trying to make a generated town a lasting place instead of a one-time picture.** You should be able to lock a house, redraw one block or let the town age for decades, without the map breaking or losing track of which house is which. In a wide search up to today I found nobody who does that for a whole town. Almost every piece of it exists somewhere; what's unsolved is holding the pieces together. Your kernel doesn't do that yet either. It's what the work is aimed at.

## The problem

Most town generators keep a town as loose shapes: a list of streets, a pile of house outlines, a wall drawn over them. That works for one picture. It stops working when you want to keep using the town:

- **It breaks.** Lines overlap by a hair or leave slivers. The usual cure is to reroll, to nudge points and try again, or to leave something out.
- **It forgets.** Redraw a district, and the names, residents and notes you attached to its houses are gone or sit on the wrong house.
- **It can't age.** The town can be made again, but it can't grow, burn and be rebuilt while the rest stays as it was.

Researchers have named this gap themselves. A [2010 paper](https://pcgworkshop.com/archive/smelik2010integrating.pdf) on mixing generated worlds with hand edits said "so far the topic is as good as unaddressed". A [2014 survey](https://www.cs.princeton.edu/courses/archive/fall16/cos526/papers/smelik14.pdf) put redrawing that keeps hand edits first on its list of what the field needs. Esri's CityEngine, the big commercial city generator, still says only that lots ["have higher chances"](https://doc.arcgis.com/en/cityengine/latest/help/help-layers-block-parameters.htm) of keeping their attributes after a change.

## Why it's still open

Three fields each hold one part of the answer:

- **Land registries** keep one shared map for decades, but people draw it. It invents nothing.
- **Engineering drawing programs** change a model safely and keep track of its parts, but for one object at a time, made by hand.
- **Town generators** invent whole towns, but nothing lasting lies underneath.

Your kernel tries to give a town generator the discipline of a land registry and the safe changes of a drawing program. From what we've seen while building it, I think this is hard because the parts work against each other. Keeping lines a least distance apart means moving some of them. Each move can cause a new conflict next door, which works against "nothing else changes". And names usually hang on a position or a number in a list, so moving things loses them.

## The nine promises

1. **One shared map.** A street's edge and the plot behind it are the same line, stored once, so they can't drift apart. This runs through five levels, from land down to house.
   - *Elsewhere:* [Oracle's map database](https://docs.oracle.com/en/database/oracle/oracle-database/26/topol/topology-geometry-layer-hierarchy.html) nests land parcels up to states, and [vectorstream](https://vectorstream.dev/docs/concepts-layers/), a drawing library for web maps, shares borders within one layer. I found no running town generator with walls, streets, blocks, plots and houses all on one set of lines.
   - *Yours today:* streets and blocks work. We cut 281,781 blocks in 240 test cities and none was refused. In 17 of them the block and the street edge still disagree by more than allowed. Plots and houses exist only in tests.
2. **Clean shapes.** After every change, lines keep a least length, a least distance (25 cm) and a least corner angle (5 degrees).
   - *Elsewhere:* circuit-board editors and a Google library keep least distances. I found nobody keeping all three, after every change, on one shared map.
   - *Yours today:* 240,000 random tests gave no invalid result. But a too-sharp corner on a wall, shore, kerb or plot line only gets a warning.
3. **Whole or not at all.** A change goes in complete and valid, or is refused with a reason. The map is never left half-done.
   - *Elsewhere:* good engineering software already works this way, some of it [in the browser](https://github.com/commonplace-technologies/kernel). Yours sets a stricter bar: refusing a lawful request counts as our own fault.
   - *Yours today:* of about 4.8 million random lines, 196 were refused, at least 127 of them rightly. The other 69 are being repaired or studied. Removing a line still fails in some test cases, and one known case leaves a damaged map. Both have repairs planned or running.
4. **Names that last.** Each street, plot and house is named by its role in the town, so a note or a resident can stay with it through splits, merges and redraws. When that's impossible, the map says so.
   - *Elsewhere:* done for [buildings](https://www.peterwonka.net/Publications/pdfs/2019.EG.Lipp.LocalEditingProceduralModels.pdf) and for [machine parts](https://raw.githubusercontent.com/mageaustralia/cadkit-kernel/main/book/src/kernel/naming.md), but I found no one doing it for streets, plots and houses together.
   - *Yours today:* when we redrew the streets of test cities on purpose, 1 name in 100 stayed, 18 passed to a successor and 81 were retired. None landed on the wrong thing. Small edits by a user are untested, because editing comes in a later stage.
5. **Redraw one spot.** Redraw one block, nothing outside a declared area moves, and the result is tested to equal a full rebuild.
   - *Elsewhere:* the parts exist separately, for circuit boards and single objects.
   - *Yours today:* not run once. Changes to the land itself will reach further: 1 cm in a hill town's outline can shift its wall by up to 16.8 metres.
6. **The same town everywhere.** One seed gives exactly the same map on every device.
   - *Elsewhere:* already done, also by [town generators](https://github.com/cobmuddybug/town-gen).
   - *Yours today:* 2 of 10 planned comparisons have run, with no difference in 100 cities. No browser has run it.
7. **Derived shapes under the same rules.** Street widths, kerbs, roof ridges and river middle lines come from the same map, each checked and each with a declared fallback.
   - *Elsewhere:* each exists in some library. I didn't find all of them in one engine.
   - *Yours today:* 1,998 of 2,000 test roofs came out in full. 302 of 3,996 rivers still get no middle line; that repair is being built.
8. **Growth over time.** The town grows, declines and rebuilds, and what survives is left alone, down to the single house.
   - *Elsewhere:* [Magna Urbis](https://magna-urbis.org/) has growth, decline and ruins in the browser today. It keeps the old streets and walls when a town grows, but cuts all plots and houses again.
   - *Yours today:* designed, not run.
9. **All of it in an ordinary web page.**
   - *Elsewhere:* already done.
   - *Yours today:* there is no page yet, and it's far too slow. The streets and blocks of one city take 80 to 130 seconds on a cloud machine, and the goal is 0.1 second. A trial version needs about 4.

## What I found nobody doing

The real significance lies in two combinations:

- **A shared town map that stays clean after every change** (promises 1, 2 and 3).
- **Names that survive a redraw, where the redraw itself is proven equal to a full rebuild** (promises 4 and 5).

With both, a generator becomes something you can build on. For SettlementForge that would mean:

- You reroll a quarter, and the houses you locked keep their families.
- A town burns and is rebuilt with its history intact.
- A change in the dossier alters the map only where it must.
- Floor plans, 3D and tabletop exports all read the same map.

Any game or tool that needs a generated place people keep changing could use the same foundation.

## What speaks against it

- **None of the nine is fully shown yet.** The first three have large tests behind them. The fifth and eighth have none.
- **Clean lines don't make a town beautiful.** Magna Urbis designed an engine on nearly the same idea and [dropped it on 21 November](https://github.com/dunkean/burgmap/blob/57635a70ac24ce8002a835364aa6831ac86a37cf/docs/design/TOWN_ENGINE_2_DESIGN_2026-11-21.md) because its towns "did not reach the look of the classic engine". Your first town picture comes in the next stage, and only then will we know how yours look.
- **Others are close.** Magna Urbis already shows finished, editable towns in a browser. CadKit, a free kernel for machine parts, kept every name in 214 of 216 test edits and checks its partial rebuilds against full ones. Yours hasn't run either test.

## How sure this is

Four research passes and a separate review opened about 45 projects and papers. The last searches still turned up three projects we hadn't seen, so this means "we found nobody", which is weaker than "nobody exists". Several of the closest projects are only weeks old. Before you claim in public to be the first, the search should be run again.

A sentence you can safely use today: "As of 22 December 2026, we found no system that keeps a whole generated town on one clean shared map, with names that stay with their street or house while the town is redrawn or grows. That is what we're building."
