# What the next stage must change or gain for walls at rivers (J896)

M0 builds: the town's limit, one bank, the quay strip, the reduced count, the bridge's gate, the far bank as land outside the wall (M0-c-01 S18, M0-c-04 S14), and two walls that share their line or have town between them (M0-c-04 S15, J897). M0's `S3Slice.bank` names the bounding rivers; every item below reads it and none decides again which river bounds.

**M1-sit-08, with M1-sit-07: the centre at its river.** The siting ladder moves the centre to the nearest point of a bank where no crossing site is near. It must stop short of the bank: a plaza needs its own radius, the quay and the wall's strips. In the trial the rule works from 100 m between centre and bank with one wall and with two; at 60 m the wall bends to the bank round the plaza and no bridge gate was found in the made town. Ask at least 100 m, and prefer the end of a crossing site: the bridge gate is then the town's first. Keep the town off the map's edge too: a town on one bank is longer, and one of the trial's towns was refused where its second wall met the edge.

**M1-sit-03: gate picks.** `waterfrontShareOf` says a river bank does not count, and the item's text repeats the old design sentence. A BOUNDING river counts like a shore; a narrower one does not. The share is M0's (contour sides whose outer ends are closed ground). The bridge's pick is a forced pick and comes first of all, before a harbour pick. T46-1 (main gates equal the reduced N) then holds for river towns as well. Where a town has a harbour on its river, the harbour's gate is a second gate on the front: M0 has no rule for two there.

**M1-wall-04: the trace policy.** "Rivers keep their water gates" holds for narrower rivers only; at a bounding river the ring is closed behind the quay, as M0 builds it. `openChain` cuts a wall where the boundary follows a sea or lake shore: it must not fire on a bounding river (28 of the 38 one-sided towns whose river side is known in full walled it). An OPEN river side is then a choice of the town, wanted for about one river town in four; it needs `openChain` for a bank, two shore anchors, and M0's line drawn on to the water at both ends. The course's law `apart` (M0-c-01 S18 LINE 6) has to survive the split of trace() into plan and commit.

**M1-wall-02: towers and gatehouses.** On a stretch two walls share there is ONE row of towers and one gatehouse a gate: walk each standing edge once, by the older enceinte; at both joints a tower stands, for three lines meet there. Towers follow the line as on any side. Along the river the study has lower and fewer towers (Cologne): a cell for the front's spacing or class can be read off `bank`. Where the wall ends at the water (an open river side) a tower stands at each end; the chain between two walled banks belongs to the walled far part. The bridge gate's house stands 30 m from the bridge's end, so its forecourt and the bridge's own must be laid as one place.

**M1-wall-05: the rungs.** The rung `open_chain` may open a wall at a bank within reach. At a bounding river it may do so only on the front, never across. Posterns to the quay (many small gates in the study) fit here as a counted extra: the rung now adds them only where N is missed.

**M1-dist-01: districts.** The strip of town between an older wall that stands back and the river wall (a third of the two-walled river towns) is one row of blocks deep and up to 2 km long: it wants its own quarter or two, not the wards behind the older wall. Seeds at bridgeheads take both landward ends of a built bridge. The near end now lies on the quay outside the wall, a strip 30 m deep: it is no seed; take the bridge's gate instead. The far end seeds the suburb there, which should be one quarter and carry the bridge's name. The quay strip belongs to no district by its size: the merge rule has to give it to the river front and not to the ward behind the wall.

**M1-net-01: crossings.** The bridge the town meets first becomes its main bridge. Where several sites stand on the front, M0 builds one; the others stay sites unless a country road takes them.

**M1-net-03, the item that gives growth its bridge proposals.** A road of a later stage may not cross a bounding river inside a walled stage; its proposals start outside the last wall.

**M2b.**
- A walled part on the far bank, in about one river town in four (19 of 73). It needs land for a stage on two banks (a second nucleus at the bridge's far end is the nearest thing the design has), a second ring, and end towers with a chain or a fortified bridge between the two.
- A fort at the bridge's far end: a small reservation on the far node of the bridge's road.
- Towns set back from their river (a dozen in the study): a siting choice and no wall rule.
