"""Produce the Aerie print kit with the standard expansion layout."""
import runpy
planet,course,art="Aerie","The Bell Run","bells"
tips=[
 'Bank costs 1 heat in gears 2–4. Hairpin can keep Swerve ready. Earning a checkpoint readies Reactive Armor.',
 'Launch straight for free. Bront and Weather Vane together cool 2 at each required checkpoint.',
 'Bank costs 2 heat in gears 2–4. Keep heading on a Rub in gears 1–3. Free Up also cools 1.',
 'Launch straight for free. Stack up to three turns in gear 2. Keel Guard cuts crash damage by 1.']
plays=[
 'From A, stack three Forward cards. Pass twice to reach the arrows. On the third, Pass to point at gate 1 or Bank right to face southeast. Plan a left turn if you need to point east again.',
 'Use Afterburner to reach an arrow before the next Forward. Leave room to land. Belfry holds its heading on a Rub in gears 1–3. The hit still costs hull.',
 'Where the road hooks back, Bank to line up the cannon for your next response. Perfect Line can put a Forward on top before the next reveal if one remains in your stack.',
 'In second gear use the lower bend when the first landing is crowded. Save Redline for a cycle when spending heat would otherwise force a downshift.']
rules=[
      ('Grid','Pick a rig and a separate start A–D. Face right in gear 1, at full hull and 0 heat. Put Next on 1. Enter each purple gate zone from outside in order. Enter green F last. Race one lap.'),
      ('Ramps','Start a step on gold arrows facing their direction and reveal Forward. Everyone chooses one response in secret as usual. Any car can Launch with Pass. Follow the lower bend to avoid the first gap.'),
      ('Launch','Pay 1 heat on reveal, free in first gear or with Bront or Lift Fan. Move straight to the gold ring three hexes ahead instead of driving one hex. Skip everything in between. A wreck during payment stays on the ramp.'),
      ('Bank','With Sela Quill or Forktail, a legal Swerve on that Forward jumps to the same ring. Pay only the Swerve cost and exhaust it as usual. Turn one side at touchdown, before contact. No Bank in fifth gear.'),
      ('Landing','Land as everyone drives. Resolve contact, gates, bonus moves and shots as usual. Other responses stay on the road. Brake skips one card. Boost, Burst and Draft never extend a jump. An illegal response becomes Pass.'),
      ('After gate 3','Face left on the third ramp with three Forward cards left. Pass on all three and the last card hits the wall. Bank right on the first card and the next two carry you northwest toward gate 4. Either way, you land on the same ring.'),
]
reminder='Choose one response. Launch with Pass or use Bank with Swerve if your car has it. Land before resolving contact.'
runpy.run_path("build-expansion-kit.py",init_globals=globals().copy())
