export const boards={"aurum": [542, 376, 271, 188], "bloom": [542, 376, 277.25, 188], "cinder": [542, 376, 264.75, 188], "nexus": [542, 376, 271, 166.34936490538905], "riviera": [542, 376, 271, 177.17468245269453], "vesper": [542, 376, 271, 188], "wyrm": [542, 376, 271, 188], "brine": [542, 376, 271, 198.82531754730547], "aerie": [542, 376, 283.5, 188], "ring": [528, 468, 264, 234], "road": [564, 426, 313.25, 256.3012701892219], "figure8": [434, 376, 217, 188], "city": [564, 392, 282, 196], "rally": [740, 244, 376.25, 176.12658773652743], "sprint": [328, 271, 164, 135.5], "marrow": [542, 376, 271, 188], "laguna": [542, 376, 271, 188], "veil": [542, 376, 271, 188], "mire": [542, 376, 271, 166.34936490538905], "axiom": [542, 376, 271.0, 188.0]};
export const faces={
 "hand0": [
  "Move",
  "\u2191",
  "Forward",
  "Drive one hex."
 ],
 "hand1": [
  "Move",
  "\u2196",
  "Left",
  "Turn 60\u00b0 left and drive one hex."
 ],
 "hand2": [
  "Move",
  "\u2197",
  "Right",
  "Turn 60\u00b0 right and drive one hex."
 ],
 "hand3": [
  "Action",
  "\u25cb",
  "Pass",
  "Drive as planned."
 ],
 "hand4": [
  "Action",
  "+1 HEAT",
  "\u2161",
  "Brake",
  "Skip this card and its turn. Keep facing."
 ],
 "hand5": [
  "Action",
  "+2 HEAT",
  "\u2196",
  "Swerve L",
  "Replace with Left. Exhaust both Swerves."
 ],
 "hand6": [
  "Action",
  "+2 HEAT",
  "\u2197",
  "Swerve R",
  "Replace with Right. Exhaust both Swerves."
 ],
 "hand7": [
  "Action",
  "+3 HEAT",
  "\u2191",
  "Boost",
  "Drive 1 extra straight. Exhaust Boost."
 ],
 "hand8": [
  "Action",
  "\u21d6",
  "Draft L",
  "Gap 1 goes left. Otherwise straight. Exhaust both Drafts."
 ],
 "hand9": [
  "Action",
  "\u21d7",
  "Draft R",
  "Gap 1 goes right. Otherwise straight. Exhaust both Drafts."
 ],
 "hand10": [
  "Action",
  "\u25c7",
  "Utility",
  "Use your equipped Utility action."
 ],
 "hand11": [
  "Action",
  "\u2605",
  "Reserve",
  "Reveal and use your chosen tuning."
 ],
 "hand12": [
  "Action",
  "P",
  "Pit",
  "Commit to service if still in the pit lane."
 ],
 "hand13": [
  "Tuning",
  "+3 HEAT",
  "\u2191\u2191",
  "Burst",
  "Exhaust Boost. Drive 2 extra straight. Spend Reserve."
 ],
 "hand14": [
  "Tuning",
  "\u22123",
  "Coolant",
  "Cool 3. Spend Reserve."
 ],
 "D01": [
  "Driver",
  "2 PT",
  "Mara Voss",
  "Boost and Burst cost 1 less heat.",
  "D01",
  "OUTRUNNERS"
 ],
 "F01": [
  "Frame",
  "3 PT",
  "Arrow",
  "In gear 5, add one Forward to your stack. 6 hull \u00b7 6 heat \u00b7 gears 1\u20135",
  "F01",
  "OUTRUNNERS"
 ],
 "E02": [
  "Engine",
  "2 PT",
  "Efficient Engine",
  "Up costs 0 heat.",
  "E02",
  "OUTRUNNERS"
 ],
 "T00": [
  "Tires",
  "0 PT",
  "Standard Tires",
  "Use standard turn limits.",
  "T00",
  "OUTRUNNERS"
 ],
 "A01": [
  "Body",
  "1 PT",
  "Light Armor",
  "Add 1 to maximum hull.",
  "A01",
  "OUTRUNNERS"
 ],
 "U03": [
  "Utility",
  "2 PT",
  "Capacitor Pulse",
  "Action \u00b7 1 charge + 1 heat. Lock a car one hex directly ahead. If it ends movement in that hex, deal 2 damage. Charges   \u25cb   \u25cb",
  "U03",
  "OUTRUNNERS"
 ],
 "D05": [
  "Driver",
  "2 PT",
  "Iri Vale \u2014 Gate Reader",
  "When you earn a required checkpoint, Cool 2.",
  "D05",
  "OUTRUNNERS"
 ],
 "F02": [
  "Frame",
  "3 PT",
  "Switchback",
  "In gear 2, you may stack up to three turns. 6 hull \u00b7 6 heat \u00b7 gears 1\u20135",
  "F02",
  "OUTRUNNERS"
 ],
 "E01": [
  "Engine",
  "1 PT",
  "Cooling Engine",
  "On Down or Double Down, Cool 3 instead of 2. Pay Double Down first.",
  "E01",
  "OUTRUNNERS"
 ],
 "T02": [
  "Tires",
  "2 PT",
  "Cornering Tires",
  "In gears 3 and 4, you may stack up to three turns.",
  "T02",
  "OUTRUNNERS"
 ],
 "U01": [
  "Utility",
  "1 PT",
  "Vent Kit",
  "Action \u00b7 0 heat. After movement, Cool 2.",
  "U01",
  "OUTRUNNERS"
 ],
 "D03": [
  "Driver",
  "1 PT",
  "Dax Rook",
  "On a Rub in gears 1\u20133, keep your heading. The other car takes yours as usual.",
  "D03",
  "OUTRUNNERS"
 ],
 "F03": [
  "Frame",
  "3 PT",
  "Bulwark",
  "Start and recover at maximum hull. 7 hull \u00b7 6 heat \u00b7 gears 1\u20135",
  "F03",
  "OUTRUNNERS"
 ],
 "T01": [
  "Tires",
  "1 PT",
  "Street Tires",
  "Swerve costs 1 less heat.",
  "T01",
  "OUTRUNNERS"
 ],
 "A02": [
  "Body",
  "2 PT",
  "Bumper",
  "On your first damaging contact each cycle, Prevent 1. Exhaust Bumper.",
  "A02",
  "OUTRUNNERS"
 ],
 "D06": [
  "Driver",
  "2 PT",
  "Sol Renn \u2014 Lapper",
  "After a nonfinal lap, Cool 2 and ready your chosen Reserve.",
  "D06",
  "OUTRUNNERS"
 ],
 "F04": [
  "Frame",
  "3 PT",
  "Relay",
  "Overheat only above 7 heat. 6 hull \u00b7 7 heat \u00b7 gears 1\u20135",
  "F04",
  "OUTRUNNERS"
 ],
 "A00": [
  "Body",
  "0 PT",
  "Standard Body",
  "Use your frame\u2019s hull.",
  "A00",
  "OUTRUNNERS"
 ],
 "A03": [
  "Body",
  "1 PT",
  "Ablative Shield",
  "On the first volley that hits you, Prevent 3. Flip this card face down for the race.",
  "A03",
  "OUTRUNNERS"
 ],
 "A04": [
  "Body",
  "1 PT",
  "Predator",
  "After your first damaging shot each cycle, if you survive, ready Boost. Your next ordinary Boost costs 0 heat. Exhaust. Keep one credit until used or wrecked.",
  "A04",
  "OUTRUNNERS"
 ],
 "A05": [
  "Body",
  "1 PT",
  "Salvage Systems",
  "On your first damaging shot each cycle, Repair 1 if you survive. Exhaust even at full hull.",
  "A05",
  "OUTRUNNERS"
 ],
 "A06": [
  "Body",
  "1 PT",
  "Reactive Armor",
  "When a volley hits you, Prevent 2 and exhaust. Ready only when you earn a required checkpoint. Keep exhausted through cleanup.",
  "A06",
  "OUTRUNNERS"
 ],
 "A07": [
  "Body",
  "1 PT",
  "Reinforced Chassis",
  "On a head-on or pileup, Prevent 1. You still stop. No reduction against rubbing, walls or shots.",
  "A07",
  "OUTRUNNERS"
 ],
 "A08": [
  "Body",
  "1 PT",
  "Countermeasures",
  "When you Brake, Seeker shots against you miss for the rest of this cycle, including this step. Leave sideways until cleanup.",
  "A08",
  "OUTRUNNERS"
 ],
 "A09": [
  "Body",
  "2 PT",
  "Freight Train",
  "On a Rub while running in gear 4 or higher, deal 1 extra damage. Check gear at contact. No bonus on head-ons or pileups.",
  "A09",
  "OUTRUNNERS"
 ],
 "A10": [
  "Body",
  "1 PT",
  "Crash Cage",
  "Add 2 to maximum hull, up to 10. Reduce heat capacity by 1.",
  "A10",
  "OUTRUNNERS"
 ],
 "A11": [
  "Body",
  "1 PT",
  "Feed Belt",
  "When you earn a required checkpoint, reload 1 charge. Your weapon holds at most 2.",
  "A11",
  "OUTRUNNERS"
 ],
 "A12": [
  "Body",
  "2 PT",
  "Keel Guard",
  "Add 1 to maximum hull. On a head-on or pileup, Prevent 1. You still stop.",
  "A12",
  "OUTRUNNERS"
 ],
 "A13": [
  "Body",
  "2 PT",
  "Rib Cage",
  "Add 1 to maximum hull. Keep your heading on a Rub in gears 1\u20133.",
  "A13",
  "OUTRUNNERS"
 ],
 "A14": [
  "Body",
  "1 PT",
  "Blast Skirt",
  "Add 1 to maximum hull. Plated. Ignore the Exposed bonus.",
  "A14",
  "OUTRUNNERS"
 ],
 "A15": [
  "Body",
  "2 PT",
  "Bark Shell",
  "Add 1 to maximum hull. Cool 1 at each required checkpoint.",
  "A15",
  "OUTRUNNERS"
 ],
 "A16": [
  "Body",
  "2 PT",
  "Silver Foil",
  "Add 1 to maximum hull. Cool 2 after Free Up.",
  "A16",
  "OUTRUNNERS"
 ],
 "A17": [
  "Body",
  "2 PT",
  "Lion Shield",
  "Add 1 to maximum hull. Prevent 1 on your first wall hit each cycle. You still stop and gain heat.",
  "A17",
  "OUTRUNNERS"
 ],
 "A18": [
  "Body",
  "2 PT",
  "Gravity Well",
  "Add 1 to maximum hull. On a head-on or pileup, Prevent 1. You still stop.",
  "A18",
  "OUTRUNNERS"
 ],
 "A19": [
  "Body",
  "2 PT",
  "Alloy Body",
  "Add 1 to maximum hull. Raise heat capacity by 1, up to 7.",
  "A19",
  "OUTRUNNERS"
 ],
 "A20": [
  "Body",
  "2 PT",
  "Bronze Lion Plate",
  "Add 1 to maximum hull. Keep your heading on a Rub in gears 1\u20133.",
  "A20",
  "OUTRUNNERS"
 ],
 "D02": [
  "Driver",
  "2 PT",
  "Iri Vale \u2014 Street Runner",
  "Swerve costs 1 less heat.",
  "D02",
  "OUTRUNNERS"
 ],
 "D04": [
  "Driver",
  "1 PT",
  "Sol Renn \u2014 Slipstream",
  "After you use Free Up, Cool 1.",
  "D04",
  "OUTRUNNERS"
 ],
 "D07": [
  "Driver",
  "2 PT",
  "Nyx \u2022 Siphon",
  "When your shot hits, Cool 1. Prevented hits count.",
  "D07",
  "OUTRUNNERS"
 ],
 "D08": [
  "Driver",
  "2 PT",
  "Vale \u2022 Evasive",
  "When you Swerve, all shots targeting you this step miss.",
  "D08",
  "OUTRUNNERS"
 ],
 "D09": [
  "Driver",
  "2 PT",
  "Nyx \u2022 Scavenger",
  "When you earn a required checkpoint, reload 1 charge.",
  "D09",
  "OUTRUNNERS"
 ],
 "D10": [
  "Driver",
  "2 PT",
  "Juno \u00b7 Ace",
  "+1 Earn a required checkpoint. \u22121 Guard. Prevent 1 weapon damage. \u22122 Boost for 0 heat.",
  "D10",
  "OUTRUNNERS"
 ],
 "D11": [
  "Driver",
  "2 PT",
  "Kit \u00b7 Slipstream",
  "+1 Commit a legal Draft. \u22121 Boost for 0 heat. \u22122 Boost for 0 heat. Drive two extra hexes instead of one.",
  "D11",
  "OUTRUNNERS"
 ],
 "D12": [
  "Driver",
  "2 PT",
  "Vera \u00b7 Redline",
  "+1 Use an ordinary Boost. \u22121 Swerve for 0 heat. \u22122 Swerve for 0 heat and Cool 2.",
  "D12",
  "OUTRUNNERS"
 ],
 "D13": [
  "Driver",
  "2 PT",
  "Ash \u00b7 Survivor",
  "+1 Lose hull and survive the step. Once per step. \u22121 On contact, Prevent 1. \u22122 At step end, Repair 2 if you survive.",
  "D13",
  "OUTRUNNERS"
 ],
 "D14": [
  "Driver",
  "2 PT",
  "Zed \u00b7 Gunner",
  "+1 Fire a weapon, hit or miss. \u22121 Cool 2 after firing. \u22122 Reload 1 charge after firing.",
  "D14",
  "OUTRUNNERS"
 ],
 "D20": [
  "Driver",
  "1 PT",
  "Sela Quill",
  "Bank. On an aligned ramp Forward, Swerve to Launch and turn at touchdown.",
  "D20",
  "OUTRUNNERS"
 ],
 "D21": [
  "Driver",
  "2 PT",
  "Bront",
  "Straight Launch costs 0 heat. When you earn a required checkpoint, Cool 1.",
  "D21",
  "OUTRUNNERS"
 ],
 "D22": [
  "Driver",
  "2 PT",
  "Tavi Reef",
  "Keep your heading on a Rub in gears 1\u20133. After you use Free Up, Cool 1.",
  "D22",
  "OUTRUNNERS"
 ],
 "D23": [
  "Driver",
  "1 PT",
  "Nox Bell",
  "You may stack three turns in gear 2.",
  "D23",
  "OUTRUNNERS"
 ],
 "D24": [
  "Driver",
  "1 PT",
  "Paz Flint",
  "Grip. Enter Rough for 1 heat instead of 2 in gears 3\u20135.",
  "D24",
  "OUTRUNNERS"
 ],
 "D25": [
  "Driver",
  "2 PT",
  "Orris Deep",
  "Cool 1 at each required checkpoint. Down and Double Down cool 3 instead of 2.",
  "D25",
  "OUTRUNNERS"
 ],
 "D26": [
  "Driver",
  "2 PT",
  "Kara Vane",
  "Keep your heading on a Rub in gears 1\u20133. Reload 1 charge at each required checkpoint.",
  "D26",
  "OUTRUNNERS"
 ],
 "D27": [
  "Driver",
  "2 PT",
  "Lumen",
  "Swerve costs 1 less heat. Cool 1 at each required checkpoint.",
  "D27",
  "OUTRUNNERS"
 ],
 "D28": [
  "Driver",
  "2 PT",
  "Rook Vale",
  "Add 1 to your weapon arc range. Cool 1 at each required checkpoint.",
  "D28",
  "OUTRUNNERS"
 ],
 "D29": [
  "Driver",
  "2 PT",
  "Mull",
  "Keep your heading on a Rub in gears 1\u20133. On a head-on or pileup, Prevent 1. You still stop.",
  "D29",
  "OUTRUNNERS"
 ],
 "D30": [
  "Driver",
  "2 PT",
  "Hex",
  "Plated. Ignore the Exposed bonus. Down and Double Down cool 3 instead of 2.",
  "D30",
  "OUTRUNNERS"
 ],
 "D31": [
  "Driver",
  "2 PT",
  "Fuse",
  "Boost and Burst cost 1 less heat. Cool 1 after you use Free Up.",
  "D31",
  "OUTRUNNERS"
 ],
 "D32": [
  "Driver",
  "2 PT",
  "Pip",
  "Graft. Repair 1 when you collect Nectar. Cool 1 after Free Up.",
  "D32",
  "OUTRUNNERS"
 ],
 "D33": [
  "Driver",
  "2 PT",
  "Mina Moss",
  "Swerve costs 1 less heat. Prevent 1 on your first wall hit each cycle. You still stop and gain heat.",
  "D33",
  "OUTRUNNERS"
 ],
 "D34": [
  "Driver",
  "2 PT",
  "Katydid",
  "Up costs 0 heat. Keep your heading on a Rub in gears 1\u20133.",
  "D34",
  "OUTRUNNERS"
 ],
 "D35": [
  "Driver",
  "2 PT",
  "Dr. Spore",
  "Cool 2 at each required checkpoint.",
  "D35",
  "OUTRUNNERS"
 ],
 "D36": [
  "Driver",
  "2 PT",
  "Alva North",
  "Studs. Turn normally on ice. Cool 1 at each required checkpoint.",
  "D36",
  "OUTRUNNERS"
 ],
 "D37": [
  "Driver",
  "2 PT",
  "Sable",
  "Swerve costs 1 less heat. Cool 1 after Free Up.",
  "D37",
  "OUTRUNNERS"
 ],
 "D38": [
  "Driver",
  "2 PT",
  "Boris Blue",
  "Stack up to three turns in gears 3 and 4. Keep your heading on a Rub in gears 1\u20133.",
  "D38",
  "OUTRUNNERS"
 ],
 "D39": [
  "Driver",
  "2 PT",
  "Vega",
  "Up costs 0 heat. Cool 1 at each required checkpoint.",
  "D39",
  "OUTRUNNERS"
 ],
 "D40": [
  "Driver",
  "2 PT",
  "Sabine",
  "Swerve costs 1 less heat. Keep your heading on a Rub in gears 1\u20133.",
  "D40",
  "OUTRUNNERS"
 ],
 "D41": [
  "Driver",
  "2 PT",
  "Brindle",
  "Boost and Burst cost 1 less heat. Cool 1 at each required checkpoint.",
  "D41",
  "OUTRUNNERS"
 ],
 "D42": [
  "Driver",
  "2 PT",
  "Orra",
  "Spellbound. Enter a Rune to ready Boost too. Cool 1 after Free Up.",
  "D42",
  "OUTRUNNERS"
 ],
 "D43": [
  "Driver",
  "2 PT",
  "Odo",
  "On a head-on or pileup, Prevent 1. You still stop. Cool 1 at each required checkpoint.",
  "D43",
  "OUTRUNNERS"
 ],
 "D44": [
  "Driver",
  "2 PT",
  "Sola",
  "Sync. Cool 1 after each portal transit. Up costs 0 heat.",
  "D44",
  "OUTRUNNERS"
 ],
 "D45": [
  "Driver",
  "2 PT",
  "K-0",
  "Keep your heading on a Rub in gears 1\u20133. Prevent 1 on your first wall hit each cycle. You still stop and gain heat.",
  "D45",
  "OUTRUNNERS"
 ],
 "D46": [
  "Driver",
  "2 PT",
  "Nyri",
  "Swerve costs 1 less heat. Cool 2 after Free Up.",
  "D46",
  "OUTRUNNERS"
 ],
 "D47": [
  "Driver",
  "2 PT",
  "Kepler",
  "Stack up to three turns in gear 2. Cool 1 at each required checkpoint.",
  "D47",
  "OUTRUNNERS"
 ],
 "D48": [
  "Driver",
  "2 PT",
  "Lucia",
  "Heel-toe. Ignore hairpins in gear 4. Cool 1 at each required checkpoint.",
  "D48",
  "OUTRUNNERS"
 ],
 "D49": [
  "Driver",
  "2 PT",
  "Marcel",
  "Swerve costs 1 less heat. Cool 1 after Free Up.",
  "D49",
  "OUTRUNNERS"
 ],
 "D50": [
  "Driver",
  "2 PT",
  "Ada",
  "Stack up to three turns in gear 2. Up costs 0 heat.",
  "D50",
  "OUTRUNNERS"
 ],
 "D51": [
  "Driver",
  "2 PT",
  "Otto",
  "Keep your heading on a Rub in gears 1\u20133. Cool 2 at each required checkpoint.",
  "D51",
  "OUTRUNNERS"
 ],
 "D52": [
  "Driver",
  "2 PT",
  "Cassia",
  "Fan Favorite. Cool 1 more when you earn Roar. Cool 1 after Free Up.",
  "D52",
  "OUTRUNNERS"
 ],
 "D53": [
  "Driver",
  "2 PT",
  "Niko",
  "Keep your heading on a Rub in gears 1\u20133. On a head-on or pileup, Prevent 1. You still stop.",
  "D53",
  "OUTRUNNERS"
 ],
 "D54": [
  "Driver",
  "2 PT",
  "Zuri",
  "Swerve costs 1 less heat. Cool 1 at each required checkpoint.",
  "D54",
  "OUTRUNNERS"
 ],
 "D55": [
  "Driver",
  "2 PT",
  "Pell",
  "Up costs 0 heat. Stack up to three turns in gear 2.",
  "D55",
  "OUTRUNNERS"
 ],
 "E00": [
  "Engine",
  "0 PT",
  "Stock Engine",
  "Use standard shift costs.",
  "E00",
  "OUTRUNNERS"
 ],
 "E03": [
  "Engine",
  "1 PT",
  "Industrial Diesel",
  "In gear 4, add one Forward to your stack. Seven cards in fourth. Keep the usual turn limit. In fifth use normal fifth gear rules.",
  "E03",
  "OUTRUNNERS"
 ],
 "E04": [
  "Engine",
  "2 PT",
  "Flash Boiler",
  "Boost and Burst cost 1 less heat.",
  "E04",
  "OUTRUNNERS"
 ],
 "E05": [
  "Engine",
  "1 PT",
  "Gate Cooler",
  "When you earn a required checkpoint, Cool 1.",
  "E05",
  "OUTRUNNERS"
 ],
 "E06": [
  "Engine",
  "1 PT",
  "Lift Fan",
  "Straight Launch costs 0 heat.",
  "E06",
  "OUTRUNNERS"
 ],
 "E07": [
  "Engine",
  "1 PT",
  "Tide Turbine",
  "After you use Free Up, Cool 2.",
  "E07",
  "OUTRUNNERS"
 ],
 "E08": [
  "Engine",
  "1 PT",
  "Furnace Core",
  "Cool 2 at each required checkpoint.",
  "E08",
  "OUTRUNNERS"
 ],
 "E09": [
  "Engine",
  "1 PT",
  "Sap Pump",
  "Cool 3 after you use Free Up.",
  "E09",
  "OUTRUNNERS"
 ],
 "E10": [
  "Engine",
  "2 PT",
  "Polar Dynamo",
  "Cool 1 after Free Up. Cool 1 at each required checkpoint.",
  "E10",
  "OUTRUNNERS"
 ],
 "E11": [
  "Engine",
  "1 PT",
  "Ember Bellows",
  "Down and Double Down cool 3 instead of 2. Cool 1 after Free Up.",
  "E11",
  "OUTRUNNERS"
 ],
 "E12": [
  "Engine",
  "1 PT",
  "Ion Pump",
  "Cool 1 at each required checkpoint. Cool 2 after Free Up.",
  "E12",
  "OUTRUNNERS"
 ],
 "E13": [
  "Engine",
  "2 PT",
  "Supercharger",
  "Boost and Burst cost 1 less heat.",
  "E13",
  "OUTRUNNERS"
 ],
 "E14": [
  "Engine",
  "2 PT",
  "Matched Reins",
  "Boost and Burst cost 1 less heat.",
  "E14",
  "OUTRUNNERS"
 ],
 "F05": [
  "Frame",
  "3 PT",
  "Mammoth",
  "6 hull \u00b7 6 heat \u00b7 gears 1\u20135. On a Rub, keep your heading and remaining bonus movement.",
  "F05",
  "OUTRUNNERS"
 ],
 "F06": [
  "Frame",
  "3 PT",
  "Rolling Fortress",
  "9 hull \u00b7 6 heat. Maximum gear 4. Use normal fourth gear movement and steering. Start in first gear.",
  "F06",
  "OUTRUNNERS"
 ],
 "F07": [
  "Frame",
  "2 PT",
  "Flicker",
  "5 hull \u00b7 6 heat \u00b7 gears 1\u20135. Use standard movement and turn limits.",
  "F07",
  "OUTRUNNERS"
 ],
 "F08": [
  "Frame",
  "3 PT",
  "Breakwater",
  "8 hull \u00b7 5 heat \u00b7 gears 1\u20135. Use standard movement and turn limits.",
  "F08",
  "OUTRUNNERS"
 ],
 "F09": [
  "Frame",
  "3 PT",
  "Sidewinder",
  "5 hull \u00b7 6 heat \u00b7 gears 1\u20135. Stack up to three turns in gear 2. Swerve costs 1 less heat.",
  "F09",
  "OUTRUNNERS"
 ],
 "F10": [
  "Frame",
  "3 PT",
  "Sunskate",
  "5 hull \u00b7 7 heat \u00b7 gears 1\u20135. In fifth gear add one Forward to your stack.",
  "F10",
  "OUTRUNNERS"
 ],
 "F11": [
  "Frame",
  "3 PT",
  "Belfry",
  "7 hull \u00b7 5 heat \u00b7 gears 1\u20135. Keep your heading on a Rub in gears 1\u20133.",
  "F11",
  "OUTRUNNERS"
 ],
 "F12": [
  "Frame",
  "3 PT",
  "Forktail",
  "6 hull \u00b7 5 heat \u00b7 gears 1\u20135. Bank. Swerve on an aligned ramp Forward to Launch and turn at touchdown.",
  "F12",
  "OUTRUNNERS"
 ],
 "F13": [
  "Frame",
  "3 PT",
  "Moon Moth",
  "6 hull \u00b7 5 heat \u00b7 gears 1\u20135. Up costs 0 heat.",
  "F13",
  "OUTRUNNERS"
 ],
 "F14": [
  "Frame",
  "3 PT",
  "Jackrabbit",
  "5 hull \u00b7 6 heat \u00b7 gears 1\u20135. Stack up to three turns in gears 3 and 4.",
  "F14",
  "OUTRUNNERS"
 ],
 "F15": [
  "Frame",
  "3 PT",
  "Ironclad",
  "7 hull \u00b7 5 heat \u00b7 gears 1\u20135. Grip. Enter Rough for 1 heat instead of 2 in gears 3\u20135.",
  "F15",
  "OUTRUNNERS"
 ],
 "F16": [
  "Frame",
  "3 PT",
  "Sawtooth",
  "6 hull \u00b7 5 heat \u00b7 gears 1\u20135. Boost and Burst cost 1 less heat.",
  "F16",
  "OUTRUNNERS"
 ],
 "F17": [
  "Frame",
  "3 PT",
  "Glass Eel",
  "5 hull \u00b7 7 heat \u00b7 gears 1\u20135. Stack up to three turns in gear 2.",
  "F17",
  "OUTRUNNERS"
 ],
 "F18": [
  "Frame",
  "3 PT",
  "Hellkite",
  "6 hull \u00b7 6 heat \u00b7 gears 1\u20135. Plated. Ignore the Exposed bonus.",
  "F18",
  "OUTRUNNERS"
 ],
 "F19": [
  "Frame",
  "3 PT",
  "Anvil",
  "8 hull \u00b7 5 heat \u00b7 gears 1\u20135. Use standard movement and turn limits.",
  "F19",
  "OUTRUNNERS"
 ],
 "F20": [
  "Frame",
  "3 PT",
  "Stinger",
  "5 hull \u00b7 7 heat \u00b7 gears 1\u20135. Stack up to three turns in gear 2.",
  "F20",
  "OUTRUNNERS"
 ],
 "F21": [
  "Frame",
  "3 PT",
  "Cutworm",
  "6 hull \u00b7 5 heat \u00b7 gears 1\u20135. Stack up to three turns in gears 3 and 4.",
  "F21",
  "OUTRUNNERS"
 ],
 "F22": [
  "Frame",
  "3 PT",
  "Seedpod",
  "5 hull \u00b7 6 heat \u00b7 gears 1\u20135. Graft. Repair 1 when you collect Nectar.",
  "F22",
  "OUTRUNNERS"
 ],
 "F23": [
  "Frame",
  "3 PT",
  "Kingfisher",
  "6 hull \u00b7 6 heat \u00b7 gears 1\u20135. Stack up to three turns in gear 2.",
  "F23",
  "OUTRUNNERS"
 ],
 "F24": [
  "Frame",
  "3 PT",
  "Orchid",
  "6 hull \u00b7 5 heat \u00b7 gears 1\u20135. Swerve costs 1 less heat.",
  "F24",
  "OUTRUNNERS"
 ],
 "F25": [
  "Frame",
  "3 PT",
  "Bullfrog",
  "7 hull \u00b7 5 heat \u00b7 gears 1\u20135. Stack up to three turns in gears 3 and 4.",
  "F25",
  "OUTRUNNERS"
 ],
 "F26": [
  "Frame",
  "3 PT",
  "Sundog",
  "6 hull \u00b7 6 heat \u00b7 gears 1\u20135. In fifth gear add one Forward to your stack.",
  "F26",
  "OUTRUNNERS"
 ],
 "F27": [
  "Frame",
  "3 PT",
  "Icebreaker",
  "7 hull \u00b7 5 heat \u00b7 gears 1\u20135. Studs. Turn normally on ice.",
  "F27",
  "OUTRUNNERS"
 ],
 "F28": [
  "Frame",
  "3 PT",
  "Mirage",
  "5 hull \u00b7 7 heat \u00b7 gears 1\u20135. Boost and Burst cost 1 less heat.",
  "F28",
  "OUTRUNNERS"
 ],
 "F29": [
  "Frame",
  "3 PT",
  "Astrolabe",
  "6 hull \u00b7 5 heat \u00b7 gears 1\u20135. Stack up to three turns in gear 2. Down and Double Down cool 3.",
  "F29",
  "OUTRUNNERS"
 ],
 "F30": [
  "Frame",
  "3 PT",
  "Paladin",
  "6 hull \u00b7 6 heat \u00b7 gears 1\u20135. Stack up to three turns in gear 2.",
  "F30",
  "OUTRUNNERS"
 ],
 "F31": [
  "Frame",
  "3 PT",
  "Grin",
  "5 hull \u00b7 6 heat \u00b7 gears 1\u20135. In fifth gear add one Forward to your stack.",
  "F31",
  "OUTRUNNERS"
 ],
 "F32": [
  "Frame",
  "3 PT",
  "Firedrake",
  "5 hull \u00b7 7 heat \u00b7 gears 1\u20135. Stack up to three turns in gears 3 and 4.",
  "F32",
  "OUTRUNNERS"
 ],
 "F33": [
  "Frame",
  "3 PT",
  "Bastion",
  "8 hull \u00b7 5 heat \u00b7 gears 1\u20135. Use standard movement and turn limits.",
  "F33",
  "OUTRUNNERS"
 ],
 "F34": [
  "Frame",
  "3 PT",
  "Comet",
  "6 hull \u00b7 6 heat \u00b7 gears 1\u20135. In fifth gear add one Forward to your stack.",
  "F34",
  "OUTRUNNERS"
 ],
 "F35": [
  "Frame",
  "3 PT",
  "Drone",
  "7 hull \u00b7 5 heat \u00b7 gears 1\u20135. Stack up to three turns in gears 3 and 4.",
  "F35",
  "OUTRUNNERS"
 ],
 "F36": [
  "Frame",
  "3 PT",
  "Manta",
  "5 hull \u00b7 7 heat \u00b7 gears 1\u20135. Sync. Cool 1 after each portal transit.",
  "F36",
  "OUTRUNNERS"
 ],
 "F37": [
  "Frame",
  "3 PT",
  "Eclipse",
  "6 hull \u00b7 5 heat \u00b7 gears 1\u20135. Boost and Burst cost 1 less heat.",
  "F37",
  "OUTRUNNERS"
 ],
 "F38": [
  "Frame",
  "3 PT",
  "Rosso",
  "6 hull \u00b7 6 heat \u00b7 gears 1\u20135. Stack up to three turns in gears 3 and 4.",
  "F38",
  "OUTRUNNERS"
 ],
 "F39": [
  "Frame",
  "3 PT",
  "Bleu",
  "5 hull \u00b7 7 heat \u00b7 gears 1\u20135. Heel-toe. Ignore hairpins in gear 4.",
  "F39",
  "OUTRUNNERS"
 ],
 "F40": [
  "Frame",
  "3 PT",
  "Wasp",
  "5 hull \u00b7 6 heat \u00b7 gears 1\u20135. In fifth gear add one Forward to your stack.",
  "F40",
  "OUTRUNNERS"
 ],
 "F41": [
  "Frame",
  "3 PT",
  "Silber",
  "7 hull \u00b7 5 heat \u00b7 gears 1\u20135. Boost and Burst cost 1 less heat.",
  "F41",
  "OUTRUNNERS"
 ],
 "F42": [
  "Frame",
  "3 PT",
  "Aquila",
  "6 hull \u00b7 6 heat \u00b7 gears 1\u20135. Stack up to three turns in gears 3 and 4.",
  "F42",
  "OUTRUNNERS"
 ],
 "F43": [
  "Frame",
  "3 PT",
  "Neptune",
  "8 hull \u00b7 5 heat \u00b7 gears 1\u20135. Use standard movement and turn limits.",
  "F43",
  "OUTRUNNERS"
 ],
 "F44": [
  "Frame",
  "3 PT",
  "Leo",
  "5 hull \u00b7 7 heat \u00b7 gears 1\u20135. Boost and Burst cost 1 less heat.",
  "F44",
  "OUTRUNNERS"
 ],
 "F45": [
  "Frame",
  "3 PT",
  "Mercury",
  "5 hull \u00b7 6 heat \u00b7 gears 1\u20135. In fifth gear add one Forward to your stack.",
  "F45",
  "OUTRUNNERS"
 ],
 "T03": [
  "Tires",
  "1 PT",
  "Targeting Computer",
  "Your weapon arc extends one hex farther along each ray. Check this range when aiming and after movement. A Cannon still needs an adjacent hit. Pulse has no arc.",
  "T03",
  "OUTRUNNERS"
 ],
 "T04": [
  "Tires",
  "1 PT",
  "Oversized Tires",
  "On your first wall hit each cycle, Prevent 1. Exhaust. You still stop and gain heat.",
  "T04",
  "OUTRUNNERS"
 ],
 "T05": [
  "Tires",
  "1 PT",
  "Slipstream Slicks",
  "After you use Free Up, Cool 2.",
  "T05",
  "OUTRUNNERS"
 ],
 "T06": [
  "Tires",
  "1 PT",
  "Hollow Rims",
  "Raise heat capacity by 1, up to 7.",
  "T06",
  "OUTRUNNERS"
 ],
 "T07": [
  "Tires",
  "1 PT",
  "Salt Cleats",
  "Grip. Enter Rough for 1 heat instead of 2 in gears 3\u20135.",
  "T07",
  "OUTRUNNERS"
 ],
 "T08": [
  "Tires",
  "1 PT",
  "Slag Tires",
  "Prevent 1 on your first wall hit each cycle. Still stop and gain heat. Cool 1 after Free Up.",
  "T08",
  "OUTRUNNERS"
 ],
 "T09": [
  "Tires",
  "1 PT",
  "Pollen Tires",
  "Raise heat capacity by 1, up to 7. Cool 1 after Free Up.",
  "T09",
  "OUTRUNNERS"
 ],
 "T10": [
  "Tires",
  "1 PT",
  "Ice Spikes",
  "Raise heat capacity by 1, up to 7. Keep your heading on a Rub in gears 1\u20133.",
  "T10",
  "OUTRUNNERS"
 ],
 "T11": [
  "Tires",
  "1 PT",
  "Moonsteel Rims",
  "Raise heat capacity by 1, up to 7. Cool 1 at each required checkpoint.",
  "T11",
  "OUTRUNNERS"
 ],
 "T12": [
  "Tires",
  "2 PT",
  "Mag Clamps",
  "Raise heat capacity by 1, up to 7. Swerve costs 1 less heat.",
  "T12",
  "OUTRUNNERS"
 ],
 "T13": [
  "Tires",
  "2 PT",
  "Wire Wheels",
  "Stack up to three turns in gears 3 and 4.",
  "T13",
  "OUTRUNNERS"
 ],
 "T14": [
  "Tires",
  "1 PT",
  "Spoked Wheels",
  "Cool 2 after you use Free Up.",
  "T14",
  "OUTRUNNERS"
 ],
 "U00": [
  "Utility",
  "0 PT",
  "Empty Utility Mount",
  "No Utility action.",
  "U00",
  "OUTRUNNERS"
 ],
 "U04": [
  "Utility",
  "2 PT",
  "Seeker",
  "Action \u00b7 1 charge + 1 heat. Lock a car in your arc. If it ends movement in your arc, deal 2 damage.",
  "U04",
  "OUTRUNNERS"
 ],
 "U05": [
  "Utility",
  "2 PT",
  "Breach Cannon",
  "Action \u00b7 1 charge + 2 heat. Lock a car in your arc. If it ends movement one hex directly ahead, deal 3 damage.",
  "U05",
  "OUTRUNNERS"
 ],
 "U06": [
  "Utility",
  "2 PT",
  "Unstoppable",
  "Reaction \u00b7 Spend 2 Focus on contact. Keep your heading and Prevent 2. Uses your Focus spend for this step. Declare before changing headings. Stops and loss of bonus movement still apply.",
  "U06",
  "OUTRUNNERS"
 ],
 "U07": [
  "Utility",
  "1 PT",
  "Ram Plate",
  "On a head-on, Prevent 1. Includes opposite edge crossings. A pileup alone does not qualify. You still stop.",
  "U07",
  "OUTRUNNERS"
 ],
 "U08": [
  "Utility",
  "1 PT",
  "Jammer",
  "When you Brake, all shots targeting you this step miss.",
  "U08",
  "OUTRUNNERS"
 ],
 "U09": [
  "Utility",
  "1 PT",
  "Weather Vane",
  "When you earn a required checkpoint, Cool 1.",
  "U09",
  "OUTRUNNERS"
 ],
 "U10": [
  "Utility",
  "1 PT",
  "Mist Net",
  "After you use Free Up, Cool 1.",
  "U10",
  "OUTRUNNERS"
 ],
 "U11": [
  "Utility",
  "1 PT",
  "Cab Fan",
  "Cool 1 at each required checkpoint.",
  "U11",
  "OUTRUNNERS"
 ],
 "U12": [
  "Utility",
  "1 PT",
  "Root Kit",
  "Graft. Repair 1 when you collect Nectar.",
  "U12",
  "OUTRUNNERS"
 ],
 "U13": [
  "Utility",
  "1 PT",
  "Dewar Flask",
  "Raise heat capacity by 1, up to 7.",
  "U13",
  "OUTRUNNERS"
 ],
 "U14": [
  "Utility",
  "1 PT",
  "Wyrm Seal",
  "Spellbound. Enter a Rune to ready Boost too. Pay the usual heat when you use it.",
  "U14",
  "OUTRUNNERS"
 ],
 "U15": [
  "Utility",
  "1 PT",
  "Phase Coil",
  "Sync. Cool 1 after each portal transit.",
  "U15",
  "OUTRUNNERS"
 ],
 "U16": [
  "Utility",
  "1 PT",
  "Chronograph",
  "Cool 1 after Free Up. Cool 1 at each required checkpoint.",
  "U16",
  "OUTRUNNERS"
 ],
 "U17": [
  "Utility",
  "1 PT",
  "Victory Wreath",
  "Fan Favorite. Cool 1 more when you earn Roar.",
  "U17",
  "OUTRUNNERS"
 ],
 "S01": [
  "Signature",
  "Once per race",
  "Afterburner",
  "On an ordinary Boost, take two bonus hexes instead of one. Pay normal heat. No Kit discount or Burst on this Boost. Resolve one hex at a time.",
  "S01",
  "OUTRUNNERS"
 ],
 "S02": [
  "Signature",
  "Once per race",
  "Hairpin",
  "Swerve for 0 heat. Cool 2 and keep Swerve ready. Use a legal Swerve. No Focus discount on this move. Fifth gear still forbids it.",
  "S02",
  "OUTRUNNERS"
 ],
 "S03": [
  "Signature",
  "Once per race",
  "Heavy Round",
  "Add 2 damage to one Seeker shot. Pay normal ammo and heat. Spend the card even if the target escapes.",
  "S03",
  "OUTRUNNERS"
 ],
 "S04": [
  "Signature",
  "Once per race",
  "Wrecking Ball",
  "On your first Rub this step, deal 2 extra damage. Stacks with Freight Train. A head-on or pileup does not count. Spent even without contact.",
  "S04",
  "OUTRUNNERS"
 ],
 "S05": [
  "Signature",
  "Once per race",
  "Field Repair",
  "On reveal, Repair 3. Resolve before movement. Cannot restore a wreck or exceed maximum hull.",
  "S05",
  "OUTRUNNERS"
 ],
 "S06": [
  "Signature",
  "Once per race",
  "Redline",
  "Ignore overheating for the rest of this cycle. Heat still rises to its limit. Earlier damage and forced downshifts stand.",
  "S06",
  "OUTRUNNERS"
 ],
 "S07": [
  "Signature",
  "Once per race",
  "Perfect Line",
  "Before the next reveal, rearrange your remaining face-down moves. Keep the same cards. No changes to revealed moves.",
  "S07",
  "OUTRUNNERS"
 ],
 "S08": [
  "Signature",
  "Once per race",
  "Overdrive",
  "Ready Boost and Draft before resolving your response. Use a normal response to play either. No additional Burst, free shift or action.",
  "S08",
  "OUTRUNNERS"
 ],
 "S09": [
  "Signature",
  "Once per race",
  "Full Send",
  "Car contact cannot cancel your remaining movement this cycle. Take damage and heading changes. Blocked swaps stay blocked. Walls and wrecks still stop you.",
  "S09",
  "OUTRUNNERS"
 ],
 "S10": [
  "Signature",
  "Once per race",
  "Last Stand",
  "The next time you would wreck this cycle, keep 1 hull instead. One save only. Other penalties still apply.",
  "S10",
  "OUTRUNNERS"
 ],
 "A21": [
  "Body",
  "1 PT",
  "Chitin",
  "Add 1 to maximum hull.",
  "A21",
  "OUTRUNNERS"
 ],
 "D56": [
  "Driver",
  "2 PT",
  "Iva",
  "Regrow. At each required checkpoint, if you have 1\u20133 hull, Repair 1.",
  "D56",
  "OUTRUNNERS"
 ],
 "D57": [
  "Driver",
  "2 PT",
  "Kesh",
  "Stack up to three turns in gears 3 and 4. Keep your heading on a Rub in gears 1\u20133.",
  "D57",
  "OUTRUNNERS"
 ],
 "D58": [
  "Driver",
  "2 PT",
  "Sister Coil",
  "Swerve costs 1 less heat. Cool 1 at each required checkpoint.",
  "D58",
  "OUTRUNNERS"
 ],
 "D59": [
  "Driver",
  "2 PT",
  "Miro",
  "Extend your weapon arc by one hex along each ray. Reload 1 charge at each required checkpoint.",
  "D59",
  "OUTRUNNERS"
 ],
 "E15": [
  "Engine",
  "1 PT",
  "Second Heart",
  "Down and Double Down cool 3 instead of 2. Cool 1 at each required checkpoint.",
  "E15",
  "OUTRUNNERS"
 ],
 "F46": [
  "Frame",
  "3 PT",
  "Eyetooth",
  "5 hull \u00b7 6 heat \u00b7 gears 1\u20135. In fifth gear add one Forward to your stack.",
  "F46",
  "OUTRUNNERS"
 ],
 "F47": [
  "Frame",
  "3 PT",
  "Husk",
  "8 hull \u00b7 5 heat \u00b7 gears 1\u20135. Use standard movement and turn limits.",
  "F47",
  "OUTRUNNERS"
 ],
 "F48": [
  "Frame",
  "3 PT",
  "Vesicle",
  "5 hull \u00b7 7 heat \u00b7 gears 1\u20135. Stack up to three turns in gear 2.",
  "F48",
  "OUTRUNNERS"
 ],
 "F49": [
  "Frame",
  "3 PT",
  "Scissorwing",
  "6 hull \u00b7 5 heat \u00b7 gears 1\u20135. Boost and Burst cost 1 less heat.",
  "F49",
  "OUTRUNNERS"
 ],
 "T15": [
  "Tires",
  "1 PT",
  "Hookfeet",
  "Keep your heading on a Rub in gears 1\u20133. Cool 1 after Free Up.",
  "T15",
  "OUTRUNNERS"
 ],
 "U18": [
  "Utility",
  "1 PT",
  "Bud",
  "Regrow. At each required checkpoint, if you have 1\u20133 hull, Repair 1.",
  "U18",
  "OUTRUNNERS"
 ],
 "A22": [
  "Body",
  "2 PT",
  "Bubble Shell",
  "Add 1 to maximum hull. Raise heat capacity by 1, up to 7.",
  "A22",
  "OUTRUNNERS"
 ],
 "D60": [
  "Driver",
  "2 PT",
  "Mika",
  "Carve. You can also Surf on Left or Right with Pass. Cool 1 at each required checkpoint.",
  "D60",
  "OUTRUNNERS"
 ],
 "D61": [
  "Driver",
  "2 PT",
  "Rio",
  "Keep your heading on a Rub in gears 1\u20133. On a head-on or pileup, Prevent 1. You still stop.",
  "D61",
  "OUTRUNNERS"
 ],
 "D62": [
  "Driver",
  "2 PT",
  "Pearl",
  "Up costs 0 heat. Cool 1 after Free Up.",
  "D62",
  "OUTRUNNERS"
 ],
 "D63": [
  "Driver",
  "2 PT",
  "Solis",
  "Swerve costs 1 less heat. Cool 1 at each required checkpoint.",
  "D63",
  "OUTRUNNERS"
 ],
 "E16": [
  "Engine",
  "2 PT",
  "Turbofan",
  "Boost and Burst cost 1 less heat.",
  "E16",
  "OUTRUNNERS"
 ],
 "F50": [
  "Frame",
  "3 PT",
  "Bubblejet",
  "5 hull \u00b7 6 heat \u00b7 gears 1\u20135. In fifth gear add one Forward to your stack.",
  "F50",
  "OUTRUNNERS"
 ],
 "F51": [
  "Frame",
  "3 PT",
  "Tangelo",
  "7 hull \u00b7 5 heat \u00b7 gears 1\u20135. Stack up to three turns in gears 3 and 4.",
  "F51",
  "OUTRUNNERS"
 ],
 "F52": [
  "Frame",
  "3 PT",
  "Skipper",
  "5 hull \u00b7 7 heat \u00b7 gears 1\u20135. Stack up to three turns in gear 2.",
  "F52",
  "OUTRUNNERS"
 ],
 "F53": [
  "Frame",
  "3 PT",
  "Mirai",
  "6 hull \u00b7 6 heat \u00b7 gears 1\u20135. Boost and Burst cost 1 less heat.",
  "F53",
  "OUTRUNNERS"
 ],
 "T16": [
  "Tires",
  "2 PT",
  "Hydrofoils",
  "Swerve costs 1 less heat. Cool 1 after Free Up.",
  "T16",
  "OUTRUNNERS"
 ],
 "U19": [
  "Utility",
  "1 PT",
  "Fin Kit",
  "Carve. You can also Surf on Left or Right with Pass.",
  "U19",
  "OUTRUNNERS"
 ],
 "A23": [
  "Body",
  "1 PT",
  "Spirit Silk",
  "Raise heat capacity by 1, up to 7.",
  "A23",
  "OUTRUNNERS"
 ],
 "D64": [
  "Driver",
  "2 PT",
  "Yune",
  "Lantern. Cool 1 when you enter Mist and survive contact. Stack up to three turns in gear 2.",
  "D64",
  "OUTRUNNERS"
 ],
 "D65": [
  "Driver",
  "2 PT",
  "Toll",
  "On a head-on or pileup, Prevent 1. You still stop. Down and Double Down cool 3 instead of 2.",
  "D65",
  "OUTRUNNERS"
 ],
 "D66": [
  "Driver",
  "2 PT",
  "Nacre",
  "Prevent 1 on your first wall hit each cycle. Still stop and gain heat. Cool 1 at each required checkpoint.",
  "D66",
  "OUTRUNNERS"
 ],
 "D67": [
  "Driver",
  "2 PT",
  "Vell",
  "Boost and Burst cost 1 less heat. Reload 1 charge at each required checkpoint.",
  "D67",
  "OUTRUNNERS"
 ],
 "E17": [
  "Engine",
  "2 PT",
  "Ghost Fire",
  "Boost and Burst cost 1 less heat.",
  "E17",
  "OUTRUNNERS"
 ],
 "F54": [
  "Frame",
  "3 PT",
  "Moonwake",
  "6 hull \u00b7 5 heat \u00b7 gears 1\u20135. Stack up to three turns in gears 3 and 4.",
  "F54",
  "OUTRUNNERS"
 ],
 "F55": [
  "Frame",
  "3 PT",
  "Pallbearer",
  "8 hull \u00b7 5 heat \u00b7 gears 1\u20135. Use standard movement and turn limits.",
  "F55",
  "OUTRUNNERS"
 ],
 "F56": [
  "Frame",
  "3 PT",
  "Mothlight",
  "5 hull \u00b7 7 heat \u00b7 gears 1\u20135. In fifth gear add one Forward to your stack.",
  "F56",
  "OUTRUNNERS"
 ],
 "F57": [
  "Frame",
  "3 PT",
  "Dirge",
  "6 hull \u00b7 5 heat \u00b7 gears 1\u20135. Cool 1 at each required checkpoint.",
  "F57",
  "OUTRUNNERS"
 ],
 "T17": [
  "Tires",
  "1 PT",
  "Pall Wheels",
  "Swerve costs 1 less heat.",
  "T17",
  "OUTRUNNERS"
 ],
 "U20": [
  "Utility",
  "1 PT",
  "Wick",
  "Lantern. Cool 1 when you enter Mist and survive contact.",
  "U20",
  "OUTRUNNERS"
 ],
 "A24": [
  "Body",
  "1 PT",
  "Tin Roof",
  "Add 1 to maximum hull.",
  "A24",
  "OUTRUNNERS"
 ],
 "D68": [
  "Driver",
  "2 PT",
  "Skeet",
  "Paddle. Ignore Bog. Swerve costs 1 less heat.",
  "D68",
  "OUTRUNNERS"
 ],
 "D69": [
  "Driver",
  "2 PT",
  "Auntie Goo",
  "On a head-on or pileup, Prevent 1. You still stop. Cool 1 at each required checkpoint.",
  "D69",
  "OUTRUNNERS"
 ],
 "D70": [
  "Driver",
  "2 PT",
  "Clutch",
  "Stack up to three turns in gears 3 and 4. Up costs 0 heat.",
  "D70",
  "OUTRUNNERS"
 ],
 "D71": [
  "Driver",
  "2 PT",
  "Lulubelle",
  "Add 1 to your weapon arc range. Cool 1 at each required checkpoint.",
  "D71",
  "OUTRUNNERS"
 ],
 "E18": [
  "Engine",
  "2 PT",
  "Still Motor",
  "Boost and Burst cost 1 less heat.",
  "E18",
  "OUTRUNNERS"
 ],
 "F58": [
  "Frame",
  "3 PT",
  "Flathead",
  "6 hull \u00b7 6 heat \u00b7 gears 1\u20135. Stack up to three turns in gear 2.",
  "F58",
  "OUTRUNNERS"
 ],
 "F59": [
  "Frame",
  "3 PT",
  "Gator Jack",
  "8 hull \u00b7 5 heat \u00b7 gears 1\u20135. Use standard movement and turn limits.",
  "F59",
  "OUTRUNNERS"
 ],
 "F60": [
  "Frame",
  "3 PT",
  "Catfish",
  "5 hull \u00b7 7 heat \u00b7 gears 1\u20135. In fifth gear add one Forward to your stack.",
  "F60",
  "OUTRUNNERS"
 ],
 "F61": [
  "Frame",
  "3 PT",
  "Skeeter",
  "5 hull \u00b7 6 heat \u00b7 gears 1\u20135. Boost and Burst cost 1 less heat.",
  "F61",
  "OUTRUNNERS"
 ],
 "T18": [
  "Tires",
  "1 PT",
  "Mud Paddles",
  "Paddle. Ignore Bog.",
  "T18",
  "OUTRUNNERS"
 ],
 "U21": [
  "Utility",
  "1 PT",
  "Bilge Pump",
  "Cool 2 at each required checkpoint.",
  "U21",
  "OUTRUNNERS"
 ],
 "A25": [
  "Body",
  "1 PT",
  "Ceramics",
  "Add 1 to maximum hull.",
  "A25",
  "OUTRUNNERS"
 ],
 "D72": [
  "Driver",
  "2 PT",
  "Iso",
  "Regulator. When you choose Hold, Cool 1. Stack up to three turns in gear 2.",
  "D72",
  "OUTRUNNERS"
 ],
 "D73": [
  "Driver",
  "2 PT",
  "Servo Nine",
  "Keep your heading on a Rub in gears 1\u20133. On a head-on or pileup, Prevent 1. You still stop.",
  "D73",
  "OUTRUNNERS"
 ],
 "D74": [
  "Driver",
  "2 PT",
  "Octet",
  "Swerve costs 1 less heat. Cool 1 at each required checkpoint.",
  "D74",
  "OUTRUNNERS"
 ],
 "D75": [
  "Driver",
  "2 PT",
  "Prime",
  "Extend your weapon arc by one hex along each ray. Reload 1 charge at each required checkpoint.",
  "D75",
  "OUTRUNNERS"
 ],
 "E19": [
  "Engine",
  "2 PT",
  "Pulse Core",
  "Boost and Burst cost 1 less heat.",
  "E19",
  "OUTRUNNERS"
 ],
 "F62": [
  "Frame",
  "3 PT",
  "Vector",
  "6 hull \u00b7 5 heat \u00b7 gears 1\u20135. Stack up to three turns in gears 3 and 4.",
  "F62",
  "OUTRUNNERS"
 ],
 "F63": [
  "Frame",
  "3 PT",
  "Forge",
  "8 hull \u00b7 5 heat \u00b7 gears 1\u20135. Use standard movement and turn limits.",
  "F63",
  "OUTRUNNERS"
 ],
 "F64": [
  "Frame",
  "3 PT",
  "Lattice",
  "5 hull \u00b7 7 heat \u00b7 gears 1\u20135. Boost and Burst cost 1 less heat.",
  "F64",
  "OUTRUNNERS"
 ],
 "F65": [
  "Frame",
  "3 PT",
  "Redshift",
  "5 hull \u00b7 6 heat \u00b7 gears 1\u20135. In fifth gear add one Forward to your stack.",
  "F65",
  "OUTRUNNERS"
 ],
 "T19": [
  "Tires",
  "1 PT",
  "Flywheels",
  "Down and Double Down cool 3 instead of 2.",
  "T19",
  "OUTRUNNERS"
 ],
 "U22": [
  "Utility",
  "1 PT",
  "Governor",
  "Regulator. When you choose Hold, Cool 1.",
  "U22",
  "OUTRUNNERS"
 ]
};
