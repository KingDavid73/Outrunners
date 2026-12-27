"""Produce the Brine print kit with the standard expansion layout."""
import runpy
planet,course,art='Brine','The Saltworks','salt'
tips=[
 'Grip. Rough costs 1 heat in gear 3+. Boost costs 2. Free Up cools 1. Keep your heading on a Rub in gears 1–3.',
 'Grip. Rough costs 1 heat in gear 3+. Each required checkpoint cools 1. Free Up cools 2.',
 'No Grip. Rough costs 2 heat in gear 3+. Up is free. Required checkpoints reload 1 and ready your armor.',
 'Grip. Rough costs 1 heat in gear 3+. Swerve costs 1. Cool 1 at each required checkpoint.']
plays=[
 'In gear 3, Jackrabbit can take three turns. Use the paved causeway to pass a slow pack. Save Hairpin for a late change of line when the routes meet.',
 'With only 5 heat capacity, time Vent before the crossing. Vent cools after movement. Afterburner can carry you across three salt hexes, but each one adds heat.',
 'Hold gear 2 for a cool crossing or save Redline for the southern basin. The cannon needs a target directly ahead after movement. Try the narrow salt lane.',
 'Gear 2 gives you three turns and a free crossing. If the route fills up, use Perfect Line before a reveal to rearrange the hidden cards you still have.']
rules=[
 ('Grid','Take separate starts A–D facing right, at full hull, gear 1 and 0 heat. Put Next on 1. Enter teal zones 1–4 from outside in order, then enter green F. Start with one lap.'),
 ('Rough','The orange crystal hexes are road. Each time you move onto one in gears 3–5, gain 2 heat. In gears 1–2 the crossing is free. The paved causeways go around the salt.'),
 ('Grip','Paz Flint, Ironclad or Salt Cleats reduces each Rough payment to 1 heat in gears 3–5. Multiple copies give the same reduction. Every car may take either route.'),
 ('Timing','Pay response costs normally. After each move, resolve contact, then pay for Rough if you entered it and survived. Repeat for every bonus hex. Staying put costs no terrain heat.'),
 ('Overheating','Each payment above capacity costs 1 hull. Keep heat at the cap and mark one forced Down. A wreck stops further movement. Vent and Coolant resolve after all movement.'),
 ('North basin','Enter three salt hexes in gear 3, starting with 2 heat and a cap of 6. Without Grip, heat goes to 4, 6, then 6 with one lost hull and a forced Down. With Grip, finish at 5 heat.')]
reminder='Gears 1–2 cross Rough for free. Resolve each entry separately, including extra movement from Boost, Draft or Burst.'
runpy.run_path('build-expansion-kit.py',init_globals=globals().copy())
