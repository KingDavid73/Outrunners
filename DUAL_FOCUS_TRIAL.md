# Two ways to spend

[Print five drivers and Mammoth](DUAL_FOCUS.html) · [Step histories](dual-results.json) · [Earlier Focus experiment](FOCUS_TRIAL.md)

## Do drivers actually save?

With the flexible policy, the first useful chance to spend a single point came up 114 times. The bots spent 61 times (54%) and held 53 times (46%). Only 23 of those 53 holds paid for a big ability before any smaller spend or the end of observation. Of 180 big activations, 157 happened without first passing up a useful cheap effect.

| Driver | −1 uses | −2 uses | Spent immediately | Held | Held then used −2 | Used both in one race / 64 |
|---|---:|---:|---:|---:|---:|---:|
| Juno | 0 | 82 | 0 | 8 | 8 | 0 |
| Kit | 54 | 35 | 23 | 14 | 2 | 19 |
| Vera | 48 | 10 | 29 | 10 | 0 | 5 |
| Ash | 7 | 38 | 7 | 13 | 13 | 3 |
| Zed | 2 | 15 | 2 | 8 | 0 | 0 |

The first two columns count every activation at either balance. The next three count decisions starting at exactly one point. Repeated holds before the next spend count once. A chance requires an actual weapon hit for Juno, a chosen Boost or Swerve above first gear for Kit or Vera, damaging contact for Ash, or surviving a shot with heat to remove for Zed. A hit is observable after Guard was committed secretly. The count cannot tell whether a human would have anticipated it. An unconverted hold may end in a cheap spend, unused Focus or the podium cutoff.

**Kit is the best first playtest.** A short straight makes the extra hex a liability. Kit can cash in now or try to find another Draft and a longer exit. Vera rarely gets a second Boost followed by a hot Swerve. Ash can gain the second point from the contact just accepted. Juno only arms Guard at four hull or less in flexible mode. A different threshold could change her results. Zed spent in 17 of 64 starts. Half of Zed's starts had no weapon, and firing the last shot can strand a point even after a reload. Ask testers whether they can tell when that last point has no future use.

## Matched fields

80 configurations across Foundry Road and Crossroads Eight, one lap each. Rotate the omitted driver, all four seats and equipment. Each driver has 16 starts per rig per policy across the two tracks. Speed, Handling, Hunter and Mammoth share the field. The control swaps Mammoth for balanced Bulwark with the same 8 equipped hull, engine, tires, armor and Vent. All use the Opportunist response policy and existing Seeker targeting. Each row replays the same configurations and seeds. Ties split credit.

| Whole field policy | −1 | −2 | Mean winner cycles | Wrecks | Third within two cycles |
|---|---:|---:|---:|---:|---:|
| Cheap only | 239 | 0 | 7.33 | 17 | 78/80 |
| Flexible | 111 | 180 | 7.24 | 9 | 78/80 |
| Save only | 0 | 211 | 7.24 | 9 | 80/80 |
| Flexible with Bulwark | 110 | 175 | 7.20 | 13 | 76/80 |

Cheap only spends on eligible −1 effects. Save only waits for −2 even if the race ends. Flexible uses heat, hull, projected road space and ammo thresholds in dual-engine.mjs. These bots do not learn. All four cars switch policy together, so these results cannot establish which strategy beats another. Track and rig rotation is balanced in aggregate. Each track alone has a smaller subset of pairings. Do not compare the new grid directly to the earlier Shield field.

## Heavy racing

Mammoth commits to its line. It takes the hit and keeps going. The opponent retains the normal rub consequences. In the flexible field Mammoth had 64 rubs, kept a different heading 46 times across 29 races, and had a Boost or Burst pending on four initial rubs. It scored 14.5 wins and zero wrecks versus 14 wins and one wreck for Bulwark. Mean place was 2.72 versus 2.68. No clear race advantage. The heading rule did most of the work. For a physical trial, put Ash in Mammoth and aim for a contested exit. Ask whether the player deliberately contested the lane and whether the rival could reasonably avoid it.

Run `node dual-checks.mjs`, `node dual-suite.mjs`, `node dual-summary.mjs` and `node build-dual.mjs`. The final 320 races reached the podium and passed validity and Focus accounting checks. This experiment is separate from the browser game.
