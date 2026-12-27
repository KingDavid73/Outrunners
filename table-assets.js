export const boards={"ring": [528, 468, 264.0, 234.0], "road": [564, 426, 313.25, 256.3012701892219], "figure8": [434, 376, 217.0, 188.0], "city": [564, 392, 282.0, 196.0], "rally": [740, 244, 376.25, 176.12658773652743], "sprint": [328, 271, 164, 135.5]};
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
 ]
};
