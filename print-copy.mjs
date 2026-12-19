/** Copy for printed cards. Preserve earlier simulation inputs and edition-specific stats. */
export function starterCopy(cards,legacy=false){
 const rules={
 D01:'Boost and Burst cost 1 less heat.',
 D02:'Swerve costs 1 less heat.',
 D03:(legacy?'On a Rub':'On a Rub in gears 1–3')+', keep your heading. The other car takes yours as usual.',
 D04:'After you use Free Up, Cool 1.',
 D05:'When you earn a required checkpoint, Cool 2.',
 D06:'After a nonfinal lap, Cool 2 and ready your chosen Reserve.',
 F01:'In gear 5, add one Forward to your stack.',
 F02:'In gear 2, you may stack up to three turns.',
 F03:'Start and recover at maximum hull.',
 F04:'Overheat only above 7 heat.',
 E00:'Use standard shift costs.',
 E01:'On Down or Double Down, Cool 3 instead of 2. Pay Double Down first.',
 E02:'Up costs 0 heat.',
 T00:'Use standard turn limits.',
 T01:'Swerve costs 1 less heat.',
 T02:'In gears 3 and 4, you may stack up to three turns.',
 A00:'Use your frame’s hull.',
 A01:'Add 1 to maximum hull.',
 A02:'On your first damaging contact each cycle, Prevent 1. Exhaust Bumper.',
 U00:'No Utility action.',
 U01:'Action · 0 heat. After movement, Cool 2.',
 U02:'Action · 2 heat. Lock a car one hex directly ahead. If it ends movement in that hex, deal 1 damage.',
 U03:'Action · 1 charge + 1 heat. Lock a car one hex directly ahead. If it ends movement in that hex, deal 2 damage.'
 };
 for(const c of cards){
  if(!rules[c.id])throw Error(c.id);
  c.text=rules[c.id];c.note='';
  if(c.type==='Frame')c.note=(c.id==='F03'?(legacy?8:7):6)+' hull · '+(c.id==='F04'?7:6)+' heat · gears 1–5';
  if(c.id==='U03')c.note='Charges   ○   ○';
  if(c.tuning)c.tuning=[{name:'Coolant',text:'Action · 0 heat. Cool 3 after movement.'},{name:'Burst',text:'Action · '+(legacy?'2 heat':'Pay Boost heat')+'. Exhaust Boost. Drive two extra hexes straight.'}];
 }
}
