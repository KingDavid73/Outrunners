"""Four A4 card sheets and a one-page course reference. Uses base components."""
import json, runpy, sys
from pathlib import Path
from pypdf import PdfReader
from reportlab.lib.units import mm

d=runpy.run_path('build-table-kit.py')
p=d['p']
title,box,t,para,center,end=[d[k] for k in ('title','box','t','paragraph','center','end')]
ink,cream=d['ink'],d['cream']
packs=[('cinder','bloom','vesper'),('wyrm','nexus','riviera'),('aurum','marrow','laguna'),('veil','mire','axiom')]
number=next((i for i,key in enumerate(['--first','--second','--third','--fourth'],1) if key in sys.argv),1)
ids=packs[number-1]
tokens=number>=3
worlds=[json.loads(Path('planets',k+'.json').read_text(encoding='utf8')) for k in ids]
catalog={a[-2]:(a,b) for a,b in p['rig']}
codes=[k for s in worlds for k in s['codes']]
assert len(set(codes))==len(codes)==36
path=Path('output/pdf/World-cards'+('-'+str(number) if number>1 else ''))
path.parent.mkdir(exist_ok=True,parents=True)
d['start_pdf'](str(path))
title('COURSE RULES','OUTRUNNERS    /    '+', '.join(ids).upper())
para(10,33,188,'Use your usual hands, dashboards and board. Print card sheets 2–5 single-sided on A4 at 100%. Cut just inside the black borders.'+(' Page 6 has optional tokens for all twelve frames.' if tokens else ' Each card fits a standard sleeve.'),9.7)
box(10,48,50,1,ink)
t(64,49,'50 mm',9)
t(200,49,'36 CARDS    /    62 × 88 mm',10,ink,'brand','right')
for s,y in zip(worlds,[57,126,195]):
    box(10,y,190,10,ink)
    t(14,y+7,s['planet'].upper(),16,s['color'],'title')
    t(196,y+6.5,s['course'].upper()+'    /    1   >   2   >   3   >   4   >   F',10,cream,'brand','right')
    for j,(name,text) in enumerate(s['rules']):
        top=y+16+j*10
        t(11,top,name.upper(),10,ink,'title','left',30)
        assert para(43,top,156,text,9.3)<top+10
    t(11,y+64,'CARDS',9,ink,'brand')
    t(43,y+64,'    '.join(s['codes']),9.4)
box(10,265,190,17,ink)
t(14,271,'CONTACT    /    ENTRY EFFECTS    /    GATES    /    REPEAT FOR EACH BONUS HEX',10,cream)
t(14,277,'After movement, check the final hex. Resolve cooling, then shots and end effects.',9.7,cream)
end('COURSE RULES')
for j,name in enumerate([k.upper() for k in ids]+['TIRES, BODIES AND UTILITIES']):
    ids=worlds[j]['codes'][:9] if j<3 else [k for w in worlds for k in w['codes'][9:]]
    for row in range(3):
        p['row']([catalog[k] for k in ids[3*row:3*row+3]],13+90*row)
    p['page']('OUTRUNNERS    /    '+name)
if tokens:
    title('VEHICLE TOKENS','OUTRUNNERS    /    12 FRAMES')
    para(10,33,190,'Use one piece per driver. The triangle points forward. Take a spare for your dashboard or use the small copy when sharing a hex. Keep the same frame and number between tracks.',9.5)
    c=d['start_pdf'].__globals__['c']
    # Numbers and player colors match the four garage seats.
    d['colors'][1],d['colors'][2]=d['colors'][2],d['colors'][1]
    for j,s in enumerate(worlds):
        top=47+78*j
        box(10,top,190,10,ink)
        t(14,top+7,s['planet'].upper(),16,s['color'],'title')
        t(196,top+6.5,s['course'].upper(),10,cream,'brand','right')
        for i in range(3):
            d['pic'](('art/pieces/'+s['extra']+'.png',3+i,3),10+i*64,top+11,62,25)
        form='fleet-'+s['id']
        c.beginForm(form,0,0,1,1)
        c.drawImage('art/pieces/'+s['id']+'-tokens.png',0,0,1,1)
        c.endForm()
        for i,code in enumerate(s['codes'][4:8]):
            x=13+i*48
            for off,w,h in [(0,12,19),(14,12,19),(28,9,14)]:
                d['car'](i,x+off,top+40,w,h,True,True,form,s.get('reverse',[]))
            t(x,top+64,code+'   '+catalog[code][0][2],9.7,ink,'body','left',43)
    box(10,281,50,1,ink)
    t(64,283,'50 mm',9)
    end('VEHICLE TOKENS')
d['start_pdf'].__globals__['c'].save()
r=PdfReader(path.with_suffix('.pdf'),strict=True)
assert len(r.pages)==(6 if tokens else 5)
txt=''.join(x.extract_text() for x in r.pages[1:5])
assert all(txt.count(k)==1 for k in codes)
print('Verified 36 unique cards and the course reference')

