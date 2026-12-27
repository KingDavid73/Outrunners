// A field that can be assembled from one copy of each set.
export const visitors=[
 ['Sabine / Seedpod','D40 F22 E13 T11 A14 U15','Hairpin','burst'],
 ['Lucia / Manta','D48 F36 E10 T07 A06 U14','Perfect Line','coolant'],
 ['Sela / Icebreaker','D20 F27 E12 T12 A07 U04','Heavy Round','burst'],
 ['Ash / Rosso','D13 F38 E01 T09 A10 U06','Last Stand','coolant']
].map(([name,line,signature,tuning])=>({name,ids:line.split(' '),signature,tuning}));

