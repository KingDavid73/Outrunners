// Two sets of four 10-point rigs. No duplicate parts or Signatures within a set.
// Keep the new parts in illustration order.
export const crosswindParts=[
 ['F07','Flicker',2,'5 hull · 6 heat · gears 1–5. Use standard movement and turn limits.'],
 ['F08','Breakwater',3,'8 hull · 5 heat · gears 1–5. Use standard movement and turn limits.'],
 ['F09','Sidewinder',3,'5 hull · 6 heat · gears 1–5. Stack up to three turns in gear 2. Swerve costs 1 less heat.'],
 ['E04','Flash Boiler',2,'Boost and Burst cost 1 less heat.'],
 ['E05','Gate Cooler',1,'When you earn a required checkpoint, Cool 1.'],
 ['T05','Slipstream Slicks',1,'After you use Free Up, Cool 2.'],
 ['A10','Crash Cage',1,'Add 2 to maximum hull, up to 10. Reduce heat capacity by 1.'],
 ['A11','Feed Belt',1,'When you earn a required checkpoint, reload 1 charge. Your weapon holds at most 2.'],
 ['U08','Jammer',1,'When you Brake, all shots targeting you this step miss.']
];
export const crosswindRigs={
 Crosswind:['D11 F07 E04 T05 A06 U06','Overdrive'],
 Breaker:['D13 F08 E05 T04 A10 U05','Afterburner'],
 Switchblade:['D08 F09 E01 T02 A01 U08','Perfect Line'],
 Bandolier:['D07 F04 E03 T03 A11 U04','Redline'],
 Cutlass:['D02 F04 E03 T01 A03 U05','Hairpin'],
 Undertow:['D04 F05 E04 T05 A09 U07','Wrecking Ball'],
 Bastion:['D10 F06 E02 T04 A02 U00','Field Repair'],
 Interceptor:['D05 F02 E00 T02 A04 U04','Heavy Round']
};
export const combat=[
 ['U04','Seeker','Utility','Action · 1 charge + 1 heat. Lock a car in your arc. If it ends movement in your arc, deal 2 damage.'],
 ['U05','Breach Cannon','Utility','Action · 1 charge + 2 heat. Lock a car in your arc. If it ends movement one hex directly ahead, deal 3 damage.'],
 ['D07','Nyx • Siphon','Driver','When your shot hits, Cool 1. Prevented hits count.'],
 ['D09','Nyx • Scavenger','Driver','When you earn a required checkpoint, reload 1 charge.'],
 ['A03','Ablative Shield','Body','On the first volley that hits you, Prevent 3. Flip this card face down for the race.'],
 ['D08','Vale • Evasive','Driver','When you Swerve, all shots targeting you this step miss.']
];
export const expansion=[
 ['A04','Predator','Body',1,'After your first damaging shot each cycle, if you survive, ready Boost. Your next ordinary Boost costs 0 heat.','Exhaust. Keep one credit until used or wrecked.'],
 ['A05','Salvage Systems','Body',1,'On your first damaging shot each cycle, Repair 1 if you survive.','Exhaust even at full hull.'],
 ['T03','Targeting Computer','Tires',1,'Your weapon arc extends one hex farther along each ray.','Check this range when aiming and after movement. A Cannon still needs an adjacent hit. Pulse has no arc.'],
 ['A06','Reactive Armor','Body',1,'When a volley hits you, Prevent 2 and exhaust. Ready only when you earn a required checkpoint.','Keep exhausted through cleanup.'],
 ['A07','Reinforced Chassis','Body',1,'On a head-on or pileup, Prevent 1.','You still stop. No reduction against rubbing, walls or shots.'],
 ['A08','Countermeasures','Body',1,'When you Brake, Seeker shots against you miss for the rest of this cycle, including this step.','Leave sideways until cleanup.'],
 ['D10','Juno • Ace','Driver',2,'+1 · Earn a required checkpoint. −1 · Guard. Prevent 1 weapon damage. −2 · Boost for 0 heat.','Choose before responses flip. Spend protection only if hit. Keep Focus through wrecks.'],
];
export const heavy=[
 ['A09','Body',2,'Freight Train','On a Rub while running in gear 4 or higher, deal 1 extra damage.','Check gear at contact. No bonus on head-ons or pileups.'],
 ['T04','Tires',1,'Oversized Tires','On your first wall hit each cycle, Prevent 1.','Exhaust. You still stop and gain heat.'],
 ['U07','Utility',1,'Ram Plate','On a head-on, Prevent 1.','Includes opposite edge crossings. A pileup alone does not qualify. You still stop.'],
 ['E03','Engine',1,'Industrial Diesel','In gear 4, add one Forward to your stack.','Seven cards in fourth. Keep the usual turn limit. In fifth use normal fifth gear rules.'],
 ['U06','Utility',2,'Unstoppable','Reaction · Spend 2 Focus on contact. Keep your heading and Prevent 2.','Uses your Focus spend for this step. Declare before changing headings. Stops and loss of bonus movement still apply.'],
 ['F06','Frame',3,'Rolling Fortress','9 hull · 6 heat. Maximum gear 4.','Use normal fourth gear movement and steering. Start in first gear.']
];
