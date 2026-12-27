"""Two A4 pages for owners of the original complete illustrated library."""
import runpy
from pathlib import Path
from pypdf import PdfReader
d=runpy.run_path('build-table-kit.py')
p=d['p']
catalog={a[-2]:(a,b) for a,b in p['rig']}
path=Path('output/pdf')
path.mkdir(parents=True,exist_ok=True)
d['start_pdf'](str(path/'Overpass-update'))
c=d['start_pdf'].__globals__['c']
box,t,para,end,center=[d[k] for k in ['box','t','paragraph','end','center']]
ink,gold,cream=d['ink'],d['gold'],d['cream']
p['sheet']([catalog[k] for k in 'F07 F08 F09 E04 E05 T05 A10 A11 U08'.split()],False,'OVERPASS   /   NINE NEW PARTS')
p['row']([catalog['F05'],catalog['A03']],13)
box(138,13,61,88,ink)
t(142,24,'OVERPASS',18,gold,'title')
for i,line in enumerate(['Replace F05 and A03.','Mammoth now starts','with 6 hull. The Shield','prevents 3 once per race.','','Use your original driving','hands, board and pieces.','Every rig costs 10 points.','Choose one row per seat.']):
    t(142,33+6*i,line,10,cream)
t(10,114,'FOUR-PLAYER FIELDS',16,ink,'title')
t(10,122,'Use the cards in order. Hide one tuning under each engine. Every weapon begins with two charges.',9)
import json
rigs=json.loads(Path('replay-data.js').read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))['rigs']
for i,b in enumerate(rigs):
    y=128+12*i+13*(i//4)
    if i==4:t(10,y-3,'ALTERNATE FIELD',12,ink,'title')
    box(10,y,190,11,ink)
    t(13,y+7,b['name'].upper(),11,gold,'title')
    t(44,y+7,'  '.join(b['ids']+[b['signatureId']]),9.6,cream)
    t(196,y+7,'{hull} hull   /   {heat} heat cap'.format(**b),9,cream,'body','right')
para(10,245,190,'Mark each build’s hull, heat capacity, turn limits and discounts before planning. Keep all eight Forward and three of each turn. Update your dashboard when you change a part. Bonuses stack. Prevention never gives hull back.',10)
para(10,262,190,'For a first test, play one lap of Crossroads Eight. Resolve contact before checkpoint rewards. A legal shot that misses still costs ammo and heat. A bad lock becomes Pass. Clear Free Up after shifting.',10)
box(10,280,50,1,ink);t(64,282,'50 mm',9)
end('OVERPASS   /   REPLACEMENTS AND BUILD LIST')
c.save()
r=PdfReader(path/'Overpass-update.pdf',strict=True)
assert len(r.pages)==2
assert all(code in r.pages[0].extract_text() for code in 'F07 F08 F09 E04 E05 T05 A10 A11 U08'.split())

