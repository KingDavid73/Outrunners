# Crossfire • Combat playtest

[Six printable cards and firing rules](COMBAT.html) · [Race records](combat-results.json)

Use tabletop 0.5 with 3-heat Boost and Burst. Everyone still wins by crossing the line. The Hunter favors weapons over acceleration, can Brake on the first card to let traffic enter its arc, and aims at the lowest-hull target projected to remain in range. It predicts revealed moves assuming Pass. The patient variant waits for damage, a second shot at its last mark, or later cycles. Neither plans a full pursuit. All profiles retain two-cycle route planning.

## One Hunter vs Reckless, Planner and Opportunist

Each row covers 24 races. Damage is actual hull removed from rivals by the Hunter's volley after defenses, including overkill clipping. Wrecks count lethal volleys involving the Hunter, including shared hits. Wins split ties. Hits are counted before shields. Stopping or finishing can cancel paid shots.

| Hunter | Rivals | Hits / shots | Damage | Weapon wrecks | Hunter win share |
|---|---|---:|---:|---:|---:|
| Siphon Seeker | Standard | 23/48 | 46 | 0 | 18.8% |
| Siphon Cannon | Standard | 22/45 | 66 | 0 | 10.4% |
| Patient Siphon Seeker | Standard | 40/48 | 80 | 0 | 12.5% |
| Patient Siphon Cannon | Standard | 22/42 | 66 | 1 | 6.3% |
| Scavenger Seeker | Standard | 68/101 | 135 | 6 | 14.6% |
| Scavenger Seeker | Shield | 67/101 | 45 | 6 | 14.6% |
| Scavenger Seeker | Evasive | 58/92 | 115 | 2 | 25.0% |

The reloading Hunter caused six lethal volleys across five standard races. Shield reduced all-cause wrecks among its rivals from 22 to 15, despite the same count of lethal Hunter volleys. Evasive avoided six shots outright but giving up Mara's Boost discount changed driving too. These are complete build swaps. No isolated shield or driver effect can be inferred.

## Three Hunters vs one Reckless driver

With three reloading Seekers and a standard racer, 77 total wrecks occurred over 24 races, versus 35 with three Siphon Seekers. The reloading Hunters collectively took 13 of 24 wins. Their lone opponent won 11. Hunters attack each other. They do not coordinate or single out the racer.

| Lone racer's loadout | Hunter volley damage to racer | Racer wrecks, all causes | Racer win credit |
|---|---:|---:|---:|
| Standard | 149 | 22 | 11 |
| Shield | 100 | 22 | 13⅓ |
| Evasive | 118 | 20 | 12½ |

**Recommendation.** Try one Scavenger Seeker and three racing rigs first. Give one rival the Shield. In a second heat rotate the Hunter and Shield. Record whether the targeted player could choose a useful response, whether the Hunter could pass after a hit and whether repeated wrecks cost a player meaningful decisions. Before strengthening all defenses, try refreshing Shield at a required checkpoint only when spent in a sustained-fire field. That change has not been tested.

## Scope

18 configurations × three tracks × two seeds × four grid rotations. Foundry Road, Crossroads Eight and Hex Ring, one lap. All 432 reached third, 386 within two cycles. No invalid state flags. The first 12 configurations include the original Pulse comparison and defensive variants. Six more test checkpoint reload. Each row shares seeds and is a small exploratory sample. Timing, ease of aiming and deliberate human counterplay remain unmeasured.

Rigs share Relay, Efficient Engine, Standard Tires and Burst. Standard rivals use Mara, Light Armor and Pulse. Shield replaces Light Armor and costs one maximum hull. Evasive replaces Mara. Hunter takes Nyx instead of Mara and a weapon in the utility slot. Each rig costs 10 points. Duplicate cards are assumed for stress tests. The bots use ordinary steering preferences with no dedicated dodge prediction. Wreck recovery still restores full hull. No pit stops.

Run `node combat-checks.mjs`, `node combat-suite.mjs` and `node build-combat.mjs`. In the records, pack denotes three Hunters, reload selects Scavenger, focusFire selects patient shooting. hunterKO credits any lethal volley with a Hunter hit. damage in pack races excludes Hunter-on-Hunter damage. The browser game and core rules are unchanged.
