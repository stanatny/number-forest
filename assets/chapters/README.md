# Chapter destination artwork

Nine original, editable SVG illustrations for Number Forest's chapter entry cards. Each uses a `400 × 260` viewBox, rounded scenery, layered paper shapes, restrained gradients and local soft shadows. The outside of each rounded scene is transparent. No external images, fonts or links are required.

| Asset | Destination |
| --- | --- |
| `bonds.svg` | Acorn house and joining blocks |
| `arithmetic.svg` | Woodland provision stall and basket |
| `groups.svg` | Open garden with arch and raised beds |
| `sharing.svg` | Picnic table and folded cloth |
| `clock.svg` | Treehouse with clock sign |
| `decimal.svg` | Translucent garden greenhouse |
| `negative.svg` | Snow peaks and thermometer sign |
| `negative-operations.svg` | Snow workshop with positive/negative card signs |
| `parity.svg` | Puzzle cottage with keyhole door |

These are decorative destination illustrations, not task diagrams. The clock face, plant arrangement, food and sign shapes must not be used as mathematical answers. Gameplay still renders exact counts, tenths, clock hands, number-line steps and signed cards from the task model. Keep decorative scenery outside all quantity trays.

The accepted chapter badges and their two-sided Y-axis reveal are separate assets and remain unchanged. Chapter cards should load this directory rather than reusing reward badges.

The matching squirrel keeps its orange fur, cream face/belly, green scarf and curled tail. `assets/playful/buddy.svg` has local paw/tail/blink motion with rest intervals. Appending `#still` disables every internal animation; reduced motion also shows a complete static pose. Use `#still` in mathematical scenes. Happy/thinking poses remain static for the existing event feedback. `assets/acorn.svg` remains one unambiguous countable object with the original `48 × 60` viewBox.

Keep the `NumberForestHomeMotion` controller on the homepage companion: when the document is hidden, the companion is offscreen, or reduced motion is enabled, it must switch the image source to `buddy.svg#still`. External SVG media-query updates can be cached by browsers, so do not rely solely on the SVG's embedded reduced-motion query. The actual app's source-switching behavior was verified in Chromium and WebKit.
