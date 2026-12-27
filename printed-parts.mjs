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
export const aerieParts=[
 ['D20','Sela Quill',1,'Bank. On an aligned ramp Forward, Swerve to Launch and turn at touchdown.'],
 ['D21','Bront',2,'Straight Launch costs 0 heat. When you earn a required checkpoint, Cool 1.'],
 ['D22','Tavi Reef',2,'Keep your heading on a Rub in gears 1–3. After you use Free Up, Cool 1.'],
 ['D23','Nox Bell',1,'You may stack three turns in gear 2.'],
 ['F10','Sunskate',3,'5 hull · 7 heat · gears 1–5. In fifth gear add one Forward to your stack.'],
 ['F11','Belfry',3,'7 hull · 5 heat · gears 1–5. Keep your heading on a Rub in gears 1–3.'],
 ['F12','Forktail',3,'6 hull · 5 heat · gears 1–5. Bank. Swerve on an aligned ramp Forward to Launch and turn at touchdown.'],
 ['F13','Moon Moth',3,'6 hull · 5 heat · gears 1–5. Up costs 0 heat.'],
 ['T06','Hollow Rims',1,'Raise heat capacity by 1, up to 7.'],
 ['E06','Lift Fan',1,'Straight Launch costs 0 heat.'],
 ['A12','Keel Guard',2,'Add 1 to maximum hull. On a head-on or pileup, Prevent 1. You still stop.'],
 ['U09','Weather Vane',1,'When you earn a required checkpoint, Cool 1.']
];
export const aerieRigs={
 Kestrel:['D20 F10 E04 T01 A06 U04','Hairpin'],
 Thunderhead:['D21 F11 E02 T06 A01 U09','Afterburner'],
 Harrier:['D22 F12 E01 T02 A00 U05','Perfect Line'],
 Nightjar:['D23 F13 E06 T04 A12 U03','Redline']
};
export const cinderParts=[
 ["D28","Rook Vale",2,"Add 1 to your weapon arc range. Cool 1 at each required checkpoint."],
 ["D29","Mull",2,"Keep your heading on a Rub in gears 1–3. On a head-on or pileup, Prevent 1. You still stop."],
 ["D30","Hex",2,"Plated. Ignore the Exposed bonus. Down and Double Down cool 3 instead of 2."],
 ["D31","Fuse",2,"Boost and Burst cost 1 less heat. Cool 1 after you use Free Up."],
 ["F18","Hellkite",3,"6 hull · 6 heat · gears 1–5. Plated. Ignore the Exposed bonus."],
 ["F19","Anvil",3,"8 hull · 5 heat · gears 1–5. Use standard movement and turn limits."],
 ["F20","Stinger",3,"5 hull · 7 heat · gears 1–5. Stack up to three turns in gear 2."],
 ["F21","Cutworm",3,"6 hull · 5 heat · gears 1–5. Stack up to three turns in gears 3 and 4."],
 ["E08","Furnace Core",1,"Cool 2 at each required checkpoint."],
 ["T08","Slag Tires",1,"Prevent 1 on your first wall hit each cycle. Still stop and gain heat. Cool 1 after Free Up."],
 ["A14","Blast Skirt",1,"Add 1 to maximum hull. Plated. Ignore the Exposed bonus."],
 ["U11","Cab Fan",1,"Cool 1 at each required checkpoint."]
];
export const cinderRigs={
 "Broadside": [
  "D28 F18 E08 T08 A04 U04",
  "Heavy Round"
 ],
 "Scrapper": [
  "D29 F19 E02 T01 A06 U11",
  "Wrecking Ball"
 ],
 "Deadeye": [
  "D30 F20 E04 T00 A01 U03",
  "Perfect Line"
 ],
 "Wrecker": [
  "D31 F21 E01 T06 A14 U05",
  "Afterburner"
 ]
};
export const bloomParts=[
 ["D32","Pip",2,"Graft. Repair 1 when you collect Nectar. Cool 1 after Free Up."],
 ["D33","Mina Moss",2,"Swerve costs 1 less heat. Prevent 1 on your first wall hit each cycle. You still stop and gain heat."],
 ["D34","Katydid",2,"Up costs 0 heat. Keep your heading on a Rub in gears 1–3."],
 ["D35","Dr. Spore",2,"Cool 2 at each required checkpoint."],
 ["F22","Seedpod",3,"5 hull · 6 heat · gears 1–5. Graft. Repair 1 when you collect Nectar."],
 ["F23","Kingfisher",3,"6 hull · 6 heat · gears 1–5. Stack up to three turns in gear 2."],
 ["F24","Orchid",3,"6 hull · 5 heat · gears 1–5. Swerve costs 1 less heat."],
 ["F25","Bullfrog",3,"7 hull · 5 heat · gears 1–5. Stack up to three turns in gears 3 and 4."],
 ["E09","Sap Pump",1,"Cool 3 after you use Free Up."],
 ["T09","Pollen Tires",1,"Raise heat capacity by 1, up to 7. Cool 1 after Free Up."],
 ["A15","Bark Shell",2,"Add 1 to maximum hull. Cool 1 at each required checkpoint."],
 ["U12","Root Kit",1,"Graft. Repair 1 when you collect Nectar."]
];
export const bloomRigs={
 "Treehopper": [
  "D32 F23 E09 T01 A01 U04",
  "Perfect Line"
 ],
 "Honeybee": [
  "D33 F22 E04 T06 A06 U01",
  "Afterburner"
 ],
 "Glasswing": [
  "D34 F24 E01 T09 A15 U09",
  "Hairpin"
 ],
 "Toadstool": [
  "D35 F25 E02 T05 A07 U12",
  "Wrecking Ball"
 ]
};
export const vesperParts=[
 ["D36","Alva North",2,"Studs. Turn normally on ice. Cool 1 at each required checkpoint."],
 ["D37","Sable",2,"Swerve costs 1 less heat. Cool 1 after Free Up."],
 ["D38","Boris Blue",2,"Stack up to three turns in gears 3 and 4. Keep your heading on a Rub in gears 1–3."],
 ["D39","Vega",2,"Up costs 0 heat. Cool 1 at each required checkpoint."],
 ["F26","Sundog",3,"6 hull · 6 heat · gears 1–5. In fifth gear add one Forward to your stack."],
 ["F27","Icebreaker",3,"7 hull · 5 heat · gears 1–5. Studs. Turn normally on ice."],
 ["F28","Mirage",3,"5 hull · 7 heat · gears 1–5. Boost and Burst cost 1 less heat."],
 ["F29","Astrolabe",3,"6 hull · 5 heat · gears 1–5. Stack up to three turns in gear 2. Down and Double Down cool 3."],
 ["E10","Polar Dynamo",2,"Cool 1 after Free Up. Cool 1 at each required checkpoint."],
 ["T10","Ice Spikes",1,"Raise heat capacity by 1, up to 7. Keep your heading on a Rub in gears 1–3."],
 ["A16","Silver Foil",2,"Add 1 to maximum hull. Cool 2 after Free Up."],
 ["U13","Dewar Flask",1,"Raise heat capacity by 1, up to 7."]
];
export const vesperRigs={
 "Sunburst": [
  "D39 F26 E10 T05 A01 U13",
  "Redline"
 ],
 "Frostbite": [
  "D37 F27 E04 T10 A06 U01",
  "Afterburner"
 ],
 "Whiteout": [
  "D38 F28 E01 T04 A07 U04",
  "Hairpin"
 ],
 "Stargazer": [
  "D36 F29 E05 T01 A16 U09",
  "Perfect Line"
 ]
};
export const wyrmParts=[
 ['D40','Sabine',2,'Swerve costs 1 less heat. Keep your heading on a Rub in gears 1–3.'],
 ['D41','Brindle',2,'Boost and Burst cost 1 less heat. Cool 1 at each required checkpoint.'],
 ['D42','Orra',2,'Spellbound. Enter a Rune to ready Boost too. Cool 1 after Free Up.'],
 ['D43','Odo',2,'On a head-on or pileup, Prevent 1. You still stop. Cool 1 at each required checkpoint.'],
 ['F30','Paladin',3,'6 hull · 6 heat · gears 1–5. Stack up to three turns in gear 2.'],
 ['F31','Grin',3,'5 hull · 6 heat · gears 1–5. In fifth gear add one Forward to your stack.'],
 ['F32','Firedrake',3,'5 hull · 7 heat · gears 1–5. Stack up to three turns in gears 3 and 4.'],
 ['F33','Bastion',3,'8 hull · 5 heat · gears 1–5. Use standard movement and turn limits.'],
 ['E11','Ember Bellows',1,'Down and Double Down cool 3 instead of 2. Cool 1 after Free Up.'],
 ['T11','Moonsteel Rims',1,'Raise heat capacity by 1, up to 7. Cool 1 at each required checkpoint.'],
 ['A17','Lion Shield',2,'Add 1 to maximum hull. Prevent 1 on your first wall hit each cycle. You still stop and gain heat.'],
 ['U14','Wyrm Seal',1,'Spellbound. Enter a Rune to ready Boost too. Pay the usual heat when you use it.']
];
export const wyrmRigs={
 Oathkeeper:['D40 F30 E11 T11 A17 U01','Hairpin'],
 Coinshot:['D41 F31 E02 T04 A01 U14','Afterburner'],
 Pyre:['D42 F32 E05 T01 A06 U04','Heavy Round'],
 Drawbridge:['D43 F33 E01 T06 A09 U07','Wrecking Ball']
};
export const nexusParts=[
 ['D44','Sola',2,'Sync. Cool 1 after each portal transit. Up costs 0 heat.'],
 ['D45','K-0',2,'Keep your heading on a Rub in gears 1–3. Prevent 1 on your first wall hit each cycle. You still stop and gain heat.'],
 ['D46','Nyri',2,'Swerve costs 1 less heat. Cool 2 after Free Up.'],
 ['D47','Kepler',2,'Stack up to three turns in gear 2. Cool 1 at each required checkpoint.'],
 ['F34','Comet',3,'6 hull · 6 heat · gears 1–5. In fifth gear add one Forward to your stack.'],
 ['F35','Drone',3,'7 hull · 5 heat · gears 1–5. Stack up to three turns in gears 3 and 4.'],
 ['F36','Manta',3,'5 hull · 7 heat · gears 1–5. Sync. Cool 1 after each portal transit.'],
 ['F37','Eclipse',3,'6 hull · 5 heat · gears 1–5. Boost and Burst cost 1 less heat.'],
 ['E12','Ion Pump',1,'Cool 1 at each required checkpoint. Cool 2 after Free Up.'],
 ['T12','Mag Clamps',2,'Raise heat capacity by 1, up to 7. Swerve costs 1 less heat.'],
 ['A18','Gravity Well',2,'Add 1 to maximum hull. On a head-on or pileup, Prevent 1. You still stop.'],
 ['U15','Phase Coil',1,'Sync. Cool 1 after each portal transit.']
];
export const nexusRigs={
 Flare:['D44 F34 E12 T04 A01 U04','Heavy Round'],
 Cicada:['D45 F35 E05 T12 A06 U15','Hairpin'],
 Ripple:['D46 F36 E01 T01 A18 U01','Redline'],
 Orrery:['D47 F37 E02 T06 A07 U09','Perfect Line']
};
export const rivieraParts=[
 ['D48','Lucia',2,'Heel-toe. Ignore hairpins in gear 4. Cool 1 at each required checkpoint.'],
 ['D49','Marcel',2,'Swerve costs 1 less heat. Cool 1 after Free Up.'],
 ['D50','Ada',2,'Stack up to three turns in gear 2. Up costs 0 heat.'],
 ['D51','Otto',2,'Keep your heading on a Rub in gears 1–3. Cool 2 at each required checkpoint.'],
 ['F38','Rosso',3,'6 hull · 6 heat · gears 1–5. Stack up to three turns in gears 3 and 4.'],
 ['F39','Bleu',3,'5 hull · 7 heat · gears 1–5. Heel-toe. Ignore hairpins in gear 4.'],
 ['F40','Wasp',3,'5 hull · 6 heat · gears 1–5. In fifth gear add one Forward to your stack.'],
 ['F41','Silber',3,'7 hull · 5 heat · gears 1–5. Boost and Burst cost 1 less heat.'],
 ['E13','Supercharger',2,'Boost and Burst cost 1 less heat.'],
 ['T13','Wire Wheels',2,'Stack up to three turns in gears 3 and 4.'],
 ['A19','Alloy Body',2,'Add 1 to maximum hull. Raise heat capacity by 1, up to 7.'],
 ['U16','Chronograph',1,'Cool 1 after Free Up. Cool 1 at each required checkpoint.']
];
export const rivieraRigs={
 Scuderia:['D48 F38 E13 T05 A07 U01','Afterburner'],
 Corsair:['D49 F39 E05 T13 A10 U13','Hairpin'],
 Hornet:['D50 F40 E01 T04 A19 U09','Redline'],
 Monarch:['D51 F41 E02 T01 A01 U16','Perfect Line']
};
export const aurumParts=[
 ['D52','Cassia',2,'Fan Favorite. Cool 1 more when you earn Roar. Cool 1 after Free Up.'],
 ['D53','Niko',2,'Keep your heading on a Rub in gears 1–3. On a head-on or pileup, Prevent 1. You still stop.'],
 ['D54','Zuri',2,'Swerve costs 1 less heat. Cool 1 at each required checkpoint.'],
 ['D55','Pell',2,'Up costs 0 heat. Stack up to three turns in gear 2.'],
 ['F42','Aquila',3,'6 hull · 6 heat · gears 1–5. Stack up to three turns in gears 3 and 4.'],
 ['F43','Neptune',3,'8 hull · 5 heat · gears 1–5. Use standard movement and turn limits.'],
 ['F44','Leo',3,'5 hull · 7 heat · gears 1–5. Boost and Burst cost 1 less heat.'],
 ['F45','Mercury',3,'5 hull · 6 heat · gears 1–5. In fifth gear add one Forward to your stack.'],
 ['E14','Matched Reins',2,'Boost and Burst cost 1 less heat.'],
 ['T14','Spoked Wheels',1,'Cool 2 after you use Free Up.'],
 ['A20','Bronze Lion Plate',2,'Add 1 to maximum hull. Keep your heading on a Rub in gears 1–3.'],
 ['U17','Victory Wreath',1,'Fan Favorite. Cool 1 more when you earn Roar.']
];
export const aurumRigs={
 Triumph:['D52 F42 E14 T01 A01 U01','Hairpin'],
 Trident:['D53 F43 E01 T06 A09 U07','Wrecking Ball'],
 Wildfire:['D54 F44 E05 T14 A20 U09','Redline'],
 Zephyr:['D55 F45 E04 T04 A07 U17','Afterburner']
};
export const marrowParts=[
 ['D56','Iva',2,'Regrow. At each required checkpoint, if you have 1–3 hull, Repair 1.'],
 ['D57','Kesh',2,'Stack up to three turns in gears 3 and 4. Keep your heading on a Rub in gears 1–3.'],
 ['D58','Sister Coil',2,'Swerve costs 1 less heat. Cool 1 at each required checkpoint.'],
 ['D59','Miro',2,'Extend your weapon arc by one hex along each ray. Reload 1 charge at each required checkpoint.'],
 ['F46','Eyetooth',3,'5 hull · 6 heat · gears 1–5. In fifth gear add one Forward to your stack.'],
 ['F47','Husk',3,'8 hull · 5 heat · gears 1–5. Use standard movement and turn limits.'],
 ['F48','Vesicle',3,'5 hull · 7 heat · gears 1–5. Stack up to three turns in gear 2.'],
 ['F49','Scissorwing',3,'6 hull · 5 heat · gears 1–5. Boost and Burst cost 1 less heat.'],
 ['E15','Second Heart',1,'Down and Double Down cool 3 instead of 2. Cool 1 at each required checkpoint.'],
 ['T15','Hookfeet',1,'Keep your heading on a Rub in gears 1–3. Cool 1 after Free Up.'],
 ['A21','Chitin',1,'Add 1 to maximum hull.'],
 ['U18','Bud',1,'Regrow. At each required checkpoint, if you have 1–3 hull, Repair 1.']
];
export const marrowRigs={
 Fang:['D56 F46 E15 T01 A01 U05','Afterburner'],
 Molt:['D57 F47 E03 T06 A09 U07','Wrecking Ball'],
 Lumen:['D58 F48 E04 T15 A03 U18','Last Stand'],
 Reaper:['D59 F49 E05 T04 A21 U04','Heavy Round']
};
export const lagunaParts=[
 ['D60','Mika',2,'Carve. You can also Surf on Left or Right with Pass. Cool 1 at each required checkpoint.'],
 ['D61','Rio',2,'Keep your heading on a Rub in gears 1–3. On a head-on or pileup, Prevent 1. You still stop.'],
 ['D62','Pearl',2,'Up costs 0 heat. Cool 1 after Free Up.'],
 ['D63','Solis',2,'Swerve costs 1 less heat. Cool 1 at each required checkpoint.'],
 ['F50','Bubblejet',3,'5 hull · 6 heat · gears 1–5. In fifth gear add one Forward to your stack.'],
 ['F51','Tangelo',3,'7 hull · 5 heat · gears 1–5. Stack up to three turns in gears 3 and 4.'],
 ['F52','Skipper',3,'5 hull · 7 heat · gears 1–5. Stack up to three turns in gear 2.'],
 ['F53','Mirai',3,'6 hull · 6 heat · gears 1–5. Boost and Burst cost 1 less heat.'],
 ['E16','Turbofan',2,'Boost and Burst cost 1 less heat.'],
 ['T16','Hydrofoils',2,'Swerve costs 1 less heat. Cool 1 after Free Up.'],
 ['A22','Bubble Shell',2,'Add 1 to maximum hull. Raise heat capacity by 1, up to 7.'],
 ['U19','Fin Kit',1,'Carve. You can also Surf on Left or Right with Pass.']
];
export const lagunaRigs={
 Splash:['D60 F50 E16 T05 A01 U01','Afterburner'],
 Citrus:['D61 F51 E03 T06 A09 U07','Full Send'],
 Riptail:['D62 F52 E05 T16 A07 U19','Hairpin'],
 Prism:['D63 F53 E01 T04 A22 U09','Perfect Line']
};
export const veilParts=[
 ['D64','Yune',2,'Lantern. Cool 1 when you enter Mist and survive contact. Stack up to three turns in gear 2.'],
 ['D65','Toll',2,'On a head-on or pileup, Prevent 1. You still stop. Down and Double Down cool 3 instead of 2.'],
 ['D66','Nacre',2,'Prevent 1 on your first wall hit each cycle. Still stop and gain heat. Cool 1 at each required checkpoint.'],
 ['D67','Vell',2,'Boost and Burst cost 1 less heat. Reload 1 charge at each required checkpoint.'],
 ['F54','Moonwake',3,'6 hull · 5 heat · gears 1–5. Stack up to three turns in gears 3 and 4.'],
 ['F55','Pallbearer',3,'8 hull · 5 heat · gears 1–5. Use standard movement and turn limits.'],
 ['F56','Mothlight',3,'5 hull · 7 heat · gears 1–5. In fifth gear add one Forward to your stack.'],
 ['F57','Dirge',3,'6 hull · 5 heat · gears 1–5. Cool 1 at each required checkpoint.'],
 ['E17','Ghost Fire',2,'Boost and Burst cost 1 less heat.'],
 ['T17','Pall Wheels',1,'Swerve costs 1 less heat.'],
 ['A23','Spirit Silk',1,'Raise heat capacity by 1, up to 7.'],
 ['U20','Wick',1,'Lantern. Cool 1 when you enter Mist and survive contact.']
];
export const veilRigs={
 Vigil:['D64 F54 E17 T06 A01 U01','Afterburner'],
 Knell:['D65 F55 E03 T17 A09 U07','Wrecking Ball'],
 Glimmer:['D66 F56 E02 T01 A07 U20','Perfect Line'],
 Requiem:['D67 F57 E05 T05 A23 U04','Heavy Round']
};
export const mireParts=[
 ['D68','Skeet',2,'Paddle. Ignore Bog. Swerve costs 1 less heat.'],
 ['D69','Auntie Goo',2,'On a head-on or pileup, Prevent 1. You still stop. Cool 1 at each required checkpoint.'],
 ['D70','Clutch',2,'Stack up to three turns in gears 3 and 4. Up costs 0 heat.'],
 ['D71','Lulubelle',2,'Add 1 to your weapon arc range. Cool 1 at each required checkpoint.'],
 ['F58','Flathead',3,'6 hull · 6 heat · gears 1–5. Stack up to three turns in gear 2.'],
 ['F59','Gator Jack',3,'8 hull · 5 heat · gears 1–5. Use standard movement and turn limits.'],
 ['F60','Catfish',3,'5 hull · 7 heat · gears 1–5. In fifth gear add one Forward to your stack.'],
 ['F61','Skeeter',3,'5 hull · 6 heat · gears 1–5. Boost and Burst cost 1 less heat.'],
 ['E18','Still Motor',2,'Boost and Burst cost 1 less heat.'],
 ['T18','Mud Paddles',1,'Paddle. Ignore Bog.'],
 ['A24','Tin Roof',1,'Add 1 to maximum hull.'],
 ['U21','Bilge Pump',1,'Cool 2 at each required checkpoint.']
];
export const mireRigs={
 Grits:['D68 F58 E18 T05 A01 U01','Afterburner'],
 Moonshine:['D69 F59 E03 T06 A09 U07','Full Send'],
 Mudbug:['D70 F60 E04 T18 A07 U21','Hairpin'],
 Firefly:['D71 F61 E05 T01 A24 U04','Heavy Round']
};
export const axiomParts=[
 ['D72','Iso',2,'Regulator. When you choose Hold, Cool 1. Stack up to three turns in gear 2.'],
 ['D73','Servo Nine',2,'Keep your heading on a Rub in gears 1–3. On a head-on or pileup, Prevent 1. You still stop.'],
 ['D74','Octet',2,'Swerve costs 1 less heat. Cool 1 at each required checkpoint.'],
 ['D75','Prime',2,'Extend your weapon arc by one hex along each ray. Reload 1 charge at each required checkpoint.'],
 ['F62','Vector',3,'6 hull · 5 heat · gears 1–5. Stack up to three turns in gears 3 and 4.'],
 ['F63','Forge',3,'8 hull · 5 heat · gears 1–5. Use standard movement and turn limits.'],
 ['F64','Lattice',3,'5 hull · 7 heat · gears 1–5. Boost and Burst cost 1 less heat.'],
 ['F65','Redshift',3,'5 hull · 6 heat · gears 1–5. In fifth gear add one Forward to your stack.'],
 ['E19','Pulse Core',2,'Boost and Burst cost 1 less heat.'],
 ['T19','Flywheels',1,'Down and Double Down cool 3 instead of 2.'],
 ['A25','Ceramics',1,'Add 1 to maximum hull.'],
 ['U22','Governor',1,'Regulator. When you choose Hold, Cool 1.']
];
export const axiomRigs={
 Index:['D72 F62 E19 T01 A01 U01','Afterburner'],
 Piston:['D73 F63 E03 T06 A09 U07','Wrecking Ball'],
 Halo:['D74 F64 E02 T19 A07 U22','Perfect Line'],
 Bitshift:['D75 F65 E05 T05 A25 U04','Heavy Round']
};
export const brineParts=[
 ['D24','Paz Flint',1,'Grip. Enter Rough for 1 heat instead of 2 in gears 3–5.'],
 ['D25','Orris Deep',2,'Cool 1 at each required checkpoint. Down and Double Down cool 3 instead of 2.'],
 ['D26','Kara Vane',2,'Keep your heading on a Rub in gears 1–3. Reload 1 charge at each required checkpoint.'],
 ['D27','Lumen',2,'Swerve costs 1 less heat. Cool 1 at each required checkpoint.'],
 ['F14','Jackrabbit',3,'5 hull · 6 heat · gears 1–5. Stack up to three turns in gears 3 and 4.'],
 ['F15','Ironclad',3,'7 hull · 5 heat · gears 1–5. Grip. Enter Rough for 1 heat instead of 2 in gears 3–5.'],
 ['F16','Sawtooth',3,'6 hull · 5 heat · gears 1–5. Boost and Burst cost 1 less heat.'],
 ['F17','Glass Eel',3,'5 hull · 7 heat · gears 1–5. Stack up to three turns in gear 2.'],
 ['E07','Tide Turbine',1,'After you use Free Up, Cool 2.'],
 ['T07','Salt Cleats',1,'Grip. Enter Rough for 1 heat instead of 2 in gears 3–5.'],
 ['A13','Rib Cage',2,'Add 1 to maximum hull. Keep your heading on a Rub in gears 1–3.'],
 ['U10','Mist Net',1,'After you use Free Up, Cool 1.']
];
export const brineRigs={
 Sandrail:['D24 F14 E04 T01 A13 U10','Hairpin'],
 Dredger:['D25 F15 E07 T02 A01 U01','Afterburner'],
 Riptide:['D26 F16 E02 T00 A06 U05','Redline'],
 Ghostlight:['D27 F17 E01 T07 A03 U04','Perfect Line']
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
