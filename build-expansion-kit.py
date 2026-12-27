"""Produce an expansion print kit from the playable roster and the 25 mm track."""
import json, runpy, subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from reportlab.lib.units import mm
from reportlab.lib.utils import simpleSplit
from pypdf import PdfReader, PdfWriter

# Each set supplies planet, course, art, tips, plays, rules and reminder.
label=planet.upper()
dest=Path('output/pdf')/(planet+'.pdf')
dest.parent.mkdir(exist_ok=True,parents=True)
d=runpy.run_path('build-table-kit.py')
p=d['p']
catalog={a[-2]:(a,b) for a,b in p['rig']}
title,box,pic,t,para,end,center=[d[k] for k in ('title','box','pic','t','paragraph','end','center')]
ink,gold,cream=d['ink'],d['gold'],d['cream']
colors=d['colors']
colors[1],colors[2]=colors[2],colors[1]
rigs=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {library} from './prototype-data.js';
import {FIELD,inspectBuild} from './garage-stats.js';
import {faces} from './table-assets.js';
console.log(JSON.stringify(FIELD.map(name=>{
 const b=library.presets[name], [pilot,frame]=b.ids.map(k=>library.parts[k].name);
 const signatureId=Object.keys(faces).find(k=>k.startsWith('S')&&faces[k][2]===b.signature);
 return {name,pilot,frame,signatureId,...b,...inspectBuild(b)};
})));
""".replace("FIELD",planet.lower()+"Field")]))
assert len({k for b in rigs for k in b['ids']+[b['signatureId']]})==28
def setup():
    title(label,'OUTRUNNERS    /    '+course.upper())
    for i in range(3):
        pic(('art/pieces/'+art+'.png',3+i,3),10+64*i,28,62,41)
    box(10,69,190,11,ink)
    t(14,76.7,course.upper(),16,cream,'title')
    t(196,76,'1   >   2   >   3   >   4   >   F',12,gold,'brand','right')
    y=88
    for head,s in rules:
        t(10,y,head.upper(),13,ink,'title')
        y=para(10,y+5,189,s,9.6)+3
    assert y<201,y
    for i,b in enumerate(rigs):
        yy=201+i*8.6
        box(10,yy,190,8,ink);box(10,yy,10,8,colors[i])
        center(15,yy+5.6,i+1)
        t(23,yy+5.6,b['name'].upper(),10,colors[i])
        t(58,yy+5.6,b['pilot']+'   /   '+b['frame'],10,cream)
        t(196,yy+5.6,b['signature'],10,gold,'body','right')
    t(10,243,'PRINT AND DEAL',13,ink,'title')
    y=para(10,249,190,'Print single-sided on A4 at 100% with automatic orientation. Pages 2–5 are rigs, 6–9 dashboards and 10–14 the board. Reuse your four base hands and cars or print page 15 for cars and race control, 16–21 for rules and 22–28 for hands. Use opaque sleeves or add backs from 29–35.',9.2)
    y=para(10,y+2,190,'Deal eight Forward, three of each turn, one of each response and both tuning cards per player. Set Pit aside. Hide one tuning under your engine. Place two charges on each weapon. Keep your Signature face up until used.',9.2)
    assert y<280,y
    box(10,281,50,1,ink);t(64,283,'50 mm',9);t(200,283,'25 mm between hex centers',9,ink,'body','right')
    end(label)
def deck(i,b):
    assert b['points']==10 and not b['warnings']
    cards=[catalog[k] for k in b['ids']+[b['signatureId']]]
    for j in range(3):p['row'](cards[3*j:3*j+3],13+90*j)
    col=colors[i]
    box(75,193,126,88,ink)
    t(81,205,str(i+1)+'     '+b['name'].upper(),20,col,'title')
    t(195,205,'10 PT',10,cream,'brand','right')
    t(81,213,'   '.join(b['ids']+[b['signatureId']]),9,cream)
    y=224
    for text in [tips[i],plays[i],reminder]:
        for line in simpleSplit(text,'body',9.5,112*mm):
            t(81,y,line,9.5,cream);y+=4.5
        y+=3
    assert y<280,y
    end(label+'    /    '+b['name'].upper())
with TemporaryDirectory() as temp:
    tmp=Path(temp)
    d['start_pdf'](str(tmp/'kit'))
    setup()
    for i,b in enumerate(rigs):deck(i,b)
    for i,b in enumerate(rigs):
        d['rigs'][i]=b['name'].upper()
        d['pilots'][i]=b['pilot'].upper()
        d['changes'][i]=tips[i]
        d['dashboard'](i,b)
    fleet='art/pieces/'+planet.lower()+'-tokens.png'
    d['shared'](True,course.upper(),art,fleet if Path(fleet).is_file() else None,globals().get('s',{}).get('reverse',[]))
    d['rules']()
    p['sheet'](p['hand']*4,True,'FOUR HANDS')
    p['sheet'](p['hand']*4,True,'SMALL BACKS',True)
    d['start_pdf'].__globals__['c'].save()
    r=PdfReader(tmp/'kit.pdf',strict=True)
    assert len(r.pages)==30,len(r.pages)
    w=PdfWriter()
    def pages(a,b,label):
        w.append(r,pages=(a,b),outline_item=label)
    pages(0,1,course)
    pages(1,5,'Rigs')
    pages(5,9,'Dashboards')
    w.append('print-tracks/'+planet.lower()+'.pdf',outline_item='Board')
    pages(9,10,'Cars and race control')
    pages(10,16,'Tabletop rules')
    pages(16,23,'Four hands')
    pages(23,30,'Hand backs')
    w.add_metadata({'/Title':'Outrunners / '+planet+' / '+course})
    w.write(dest)
    final=PdfReader(dest,strict=True)
    assert len(final.pages)==35 and course.upper() in final.pages[14].extract_text()
    assert all(b['name'].upper() in final.pages[i+1].extract_text() for i,b in enumerate(rigs))
    print(dest,len(final.pages),'pages',dest.stat().st_size,'bytes')

