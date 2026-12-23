# One town from the command line

`bash setup.sh <empty dir>` makes the joint trial tree (0164e91a and `joint.diff`: the walls' course, the roads' courses, the land, the ribbon). Then, for each town,

    python3 one.py --tree <dir> <fixture> <seed> [--ha H] [--frame F] [--config ribbon|final] [--set K=V,...] [--keep file]

prints one JSON line. `final` is the form without the ribbon. A refused town is a line too, with the reason in `refusals`.

| field | what |
|---|---|
| `refusals`, `fallbacks` | a stage that refused, or an error thrown; walls whose own course found no band and took the plain trace |
| `streets_off_gate` | streets that pass a wall where no gate is |
| `gates_outward_over_10` | road gates where the wall bends outward by more than 10 degrees, arms of 70 m |
| `corners_over_60` | corners of the walls over 60 degrees, arms of 25 m (`wall-shape-2026-12-23/measure.py`) |
| `worst_road`, `roads_over_1_6` | length over straight distance of one main road between its own two ends |
| `detour`, `worst`, `swing` | from the plaza to the town's edge over the whole network, median and worst sixth of the compass, as in the study |
| `s3_ms` | S3's time; it means something only with a core to itself |

The ring draw is not in this tree yet: `joint.diff` is made anew when it is ruled.
