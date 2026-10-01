# Outrunners — gameplay framework v0.1

This is a proposed testing framework, not a final rulebook. Project history and preferences are in [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md). All numerical values below are starting hypotheses.

## The experience to test

**Read the track and rivals → commit to a line → reveal a surprise → spend resources to adapt → live with the result → choose the next risk.**

The central decision is: "How much speed can I commit to while retaining enough control to survive what everyone else does?"

The hidden plan should matter. Reactions should rescue or exploit specific moments without allowing unrestricted replanning. Clean stretches should move quickly; important encounters should invite a short decision. Build variety should change how players navigate that loop.

## Three layers of play

| Layer | Player decisions | First implementation |
| --- | --- | --- |
| Prepare | Track, driver, frame, parts, tuning | Fixed track and identical cars |
| Race | Hidden directions, corrections, heat, position | Main prototype focus |
| Recover | Gear change, cooling, optional pit stop | Simple gear/heat cleanup |

The eventual preparation loop is track reveal → build within a budget → choose hidden tuning → race. Custom track construction is a separate format. Start race testing without requiring either preparation system.

## Proposed round

1. **Plan together.** Choose a private sequence of Forward, Left, and Right commands equal to current gear. These are freely chosen commands, not random draws. Start with gear 1–5 and a 30-second timer that can be disabled. Begin at gear 2.
2. **Reveal one step.** Reveal everyone's next command. Calculate intended destinations from the same board state, without moving vehicles yet.
3. **Choose a correction or action.** Each player can secretly commit one available ability or pass. Reveal choices together. Apply movement changes, then calculate the resulting destinations again.
4. **Move and resolve together.** Commit final movement simultaneously. Apply collisions, walls, terrain, heat, and any event. No player gains an advantage from their token being moved first.
5. **Repeat the step loop.** Continue until the longest sequence has ended. Cars with no remaining commands stay in place; they remain obstacles and can use an ability in an active window. Their ability costs and limits still apply.
6. **Cleanup and shift.** Clear round effects, apply cooling, then simultaneously choose down/hold/up one gear. Up adds 1 heat; down removes 1 heat. The new gear applies next round.

### Why reveal intended movement before applying consequences?

The late thread places reactions after movement while also wanting swerves and brakes to prevent crashes. Those need a precise boundary. This draft lets players react to the revealed movement intent, then commits movement and damage once. It provides prevention without rewinding a resolved crash.

This is a deliberate proposed adjustment. A separate after-movement battle window can be tested later if the boost/retaliation rhythm feels missing. Do not add an unlimited chain of responses to the first prototype.

## Initial movement and reaction rules

A vehicle occupies one hex and faces one of six directions. Forward enters the neighbor ahead. Left/Right rotate facing by 60 degrees and enter the neighbor in that new direction. Following commands are interpreted relative to the car's actual facing and position after any corrections.

For the first prototype, give every car the same three abilities:

| Ability | Proposed effect | Proposed cost |
| --- | --- | --- |
| Brake | Consume this command but remain in the starting hex with unchanged facing | +1 heat |
| Swerve | Replace the revealed command with another of Forward/Left/Right | +2 heat |
| Boost | Execute the command, then advance one additional hex in the resulting facing | +2 heat; once per round |

Boost movement is checked in two substeps. An intermediate wall or collision cannot be jumped over. Cars without boosts remain at their first-step destinations during the extra substep. A hazard is checked on entry, not only at the final endpoint.

Start without weapons or counters. Add Ram or a defensive special after movement is enjoyable. Any later simultaneous push, attack, or prevention rule needs explicit ordering; "resolve everything simultaneously" alone will not specify those interactions.

**Pacing experiment:** Automatically pause for a predicted collision, wall, or event. On a clean step, offer a brief optional Action window; otherwise advance immediately. Compare this against a mandatory action choice every step. Timing and auto-advance must be adjustable.

## Heat must create a real choice

Use one clear convention: an ability that "costs 2 heat" **adds** 2 heat. Heat is strain, not a pool spent downward. Cooling removes it. The old discussion mixes both meanings; that ambiguity should end here.

Start with heat 0, cap 6, hull 6. Downshifting removes 1 heat. Start with no free universal cooling; it is a tunable switch, and later parts/pits can provide more.

Gear alone giving more commands risks making maximum gear strictly superior. Test one minimal handling rule: **at gear 4 or 5, each Left/Right movement generates 1 heat**, including a substituted turning command. Boosting follows the same heading, so it does not generate a second turning charge. Long straights favor high gear; repeated corners consume its heat headroom.

Prototype overheat: when a single resolved effect raises heat above cap, take 1 hull damage and clamp heat to cap. Mark a forced downshift of one gear for cleanup; it replaces the voluntary shift and does not provide cooling. Each separate over-cap effect can cause damage, but only one forced downshift is marked per round. These values need testing.

Do not assume this economy works: measure whether players downshift voluntarily, whether defense is affordable, and whether turning costs punish interesting lines too heavily.

## Collisions, mistakes, and finishing

Test two collision policies using the same track and starting positions:

| Policy | Two cars entering/sharing a hex | Purpose |
| --- | --- | --- |
| Contact baseline | Both take 1 hull damage and +1 heat when a new overlap begins; both occupy the hex | Simple reference |
| Rubbing variant | Sharing is allowed; abilities cost +1 heat while sharing; three cars cause 1 damage and +1 heat each | Test the late thread's softer contact idea |

In the contact baseline, staying together does not repeatedly inflict damage. Separation ends the encounter; a later overlap creates a new one. Two cars swapping adjacent hexes in the same substep count as contact too. Different-time visits to the same hex do not collide. A car entering a stationary car's hex does.

Wall/blocked terrain: stay in the last legal hex, take 1 damage and +1 heat, and cancel the remaining commands this round. At cleanup, choose a facing toward an adjacent traversable hex to recover. Allow debug overrides if no such neighbor exists.

For early tests, avoid permanent elimination. At zero hull, cancel the remaining commands, miss the next planning/movement round, and return at its cleanup with full hull, heat 0, gear 1, and a legal facing. The recovering car remains in its hex, but ignores further damage until it returns. This is a temporary recovery rule; compare the downtime with an immediate softer reset if players disengage.

Track progress uses ordered checkpoints and a finish boundary. A valid finish requires all checkpoints in order; reverse crossing or circling near the finish cannot award a lap. Earliest resolution substep to cross wins. Exact simultaneous crossings share the win in v0.1. Test a photo-finish mechanic only if ties occur often enough to matter.

## Add builds, events, and pits after the loop works

- **Builds:** start with speed, control, durability, and terrain-specialist presets. Give each one meaningful strengths and weaknesses; initially one passive and one special are enough. Introduce free assembly and point costs after presets demonstrate useful tradeoffs.
- **Tuning:** select one hidden option from a part's alternatives before racing. Reveal when used, mark it spent, and keep the ordinary ability available. Hidden tuning adds surprises without draw luck.
- **Events:** start with a small track deck and one-use marked triggers. First entry flips one card; all simultaneous entrants to that trigger receive that same event. Most effects are immediate; a minority leave an obvious persistent marker. Use a fixed deck order/seed when comparing rules. Do not permit permanent obstacles to close every route to the finish.
- **Pits:** later test an explicit pit hex: remain there and forfeit the next round's movement to cool, repair, and refresh one eligible special. Retuning can be an alternative benefit. Record whether the time cost is ever worth paying. Once-per-race relics cannot refresh.
- **Signature spectacle:** add one major track event last. It should change decisions while preserving a playable route, rather than frequently resetting the race.

## Digital prototype sequence

| Version | Scope | Question to answer |
| --- | --- | --- |
| 0 — movement bench | Editable hex track, cars, facing, private command input, step/replay/undo | Can we inspect and change the movement model quickly? |
| 1 — basic race | Identical cars, gear, checkpoints, walls, two collision policies | Is commitment/reveal enjoyable? Is there room to overtake? |
| 2 — reactions | Brake/Swerve/Boost, heat, adjustable action windows | Do corrections create excitement at an acceptable pace? |
| 3 — identity | Four presets, then drivers/parts and hidden tuning | Do different builds produce different driving decisions? |
| 4 — living track | Events, persistent hazards, pit recovery, one major gimmick | Does the environment improve the race rather than overwhelm it? |
| 5 — shared-screen play | Private phones/controllers, room join, shared race display | Does simultaneous human play retain the intended social energy? |

Version 0 is a rules workbench. It should support manual edits, track painting, adjustable values, scenario saves, undo, reset, an event log, and stepping through outcomes. Keep rules separate from presentation and content so changing a heat cost or collision policy is quick. Store commands and state snapshots so a disputed outcome can be replayed.

Compare three planning interfaces over the same movement model: directional command buttons, direct hex path selection, and a blank local grid beside the visible track for estimation. Direct clicking may remove the uncertainty the physical design wanted; keep that as an explicit comparison. Full-path reveal versus one-command reveal is another independent toggle.

Single-computer private turns are sufficient to debug, but do not validate simultaneous timed planning or social pacing. Phone networking belongs after the rules bench, before claims that multiplayer is proven. Digital speed can also hide physical bookkeeping; record what a tabletop player would need to track manually.

## How to judge each test

Save the track, starting positions, rules version, configuration, and event order. Change one major variable between comparable tests.

Record round duration, number/time of action pauses, overtakes, collision encounters, wall hits, heat at cleanup, voluntary shifts, resource use, lead changes, and recovery downtime. Ask players which decision was exciting, when they felt helpless, and whether they want another race.

Initial targets are hypotheses: a round near one minute, a complete sprint around 15–25 minutes, occasional contact, and more than one attractive line through important corners. Qualitative playtest results matter more than hitting those numbers.

Next concrete build: **an editable browser movement bench with 2–4 identical cars, hidden Forward/Left/Right sequences, simultaneous stepping, undo, and collision-policy switches.** Once that is readable and quick to operate, add the three reactions and tune the pace. Art, lore expansion, collectible packaging, and publishing plans can wait for a loop people want to repeat.
