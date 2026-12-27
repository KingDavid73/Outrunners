"""Compile the illustrated, self-contained Crossroads Eight box and export matching replay pieces."""
import runpy,json,subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from pypdf import PdfWriter,PdfReader
from reportlab.lib.units import mm
out=Path('output/pdf')
out.mkdir(parents=True,exist_ok=True)
snapshot=json.loads(Path('replay-data.js').read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))
fields=snapshot['rigs']
d=runpy.run_path('build-table-kit.py')
p=d['p']
catalog={a[-2]:(a,b) for a,b in p['rig']}
title,box,pic,t,para,end,center=[d[k] for k in ('title','box','pic','t','paragraph','end','center')]
ink,gold,cream=d['ink'],d['gold'],d['cream']
colors=d['colors']
colors[1],colors[2]=colors[2],colors[1]
notes=[
 'Draft to earn Focus. Spend it on Boost or save 2 for Unstoppable. Free Up also cools 2.',
 'Lose hull and survive to earn Focus. Time Afterburner on a straight. New gates cool 1.',
 'Brake or Swerve to dodge shots. Perfect Line can rearrange only unrevealed moves.',
 'Hit to cool 1. Reload 1 at a new gate. Seeker reaches three hexes along each ray.',
 'Swerve for free once per cycle. Use Hairpin to keep it ready. Shield stops up to 3 once.',
 'Keep heading and bonuses on a Rub. In gear 4+, deal 1 extra. Free Up also cools 3.',
 'Stop at gear 4. Up is free. Spend Focus on Guard or Boost. No Utility action.',
 'Cool 2 at each new gate. Deal weapon damage to earn a free Boost once each cycle.']
def setup():
    title('OUTRUNNERS','OVERPASS    /    CROSSROADS EIGHT')
    pic('art/furnace-run/tracks/figure8.png',10,28,190,70)
    box(10,86,190,12,ink);t(14,94,'FOUR DRIVERS     /     ONE LAP',17,cream,'title')
    t(196,94,'1   >   2   >   3   >   4   >   F',12,gold,'brand','right')
    y=108
    for head,text in [
     ('Print','Use A4 at 100% with automatic orientation. Pages 2–5 are dashboards, 6 is race control, 7–12 are rules, 13–17 are the board, 18–24 are four hands, 25–28 are the first four rigs. Print 29–35 for hand backs unless using opaque sleeves. Pages 36–43 give four alternate builds.'),
     ('Deal','Cut one car per driver and the markers below each dashboard. Keep the full dashboard with its reference. Take eight Forward, three Left, three Right, one of each response and both tuning cards. Set aside Pit. Use identical opaque backs for all hidden choices.'),
     ('Choose rigs','Match each row below to six public parts and one Signature. Put one secret tuning under the engine. Set the other aside unseen. Flip spent Signatures face down. Start in gear 1 at full hull and zero heat and Focus. Put two charges on each weapon.'),
     ('Start','Choose separate slots A–D facing right. Set Next to 1. The four-gate strips in the board pack are spares. Both loops share the center. Enter each gate zone from outside it in order. After gate 4, enter the center to finish. Last place picks a slot first in the next race.')]:
        t(10,y,head.upper(),13,ink,'title');y=para(10,y+5,189,text,9.2)+4
    assert y<198,y
    for i,b in enumerate(fields[4:]):
        x=10+i*48
        box(x,193,46,13,ink)
        t(x+2,198,'ALT '+str(i+1)+'   '+b['name'].upper(),9,colors[i])
        t(x+2,203,b['signature'],8,cream)
    for i,b in enumerate(fields[:4]):
        y=213+9*i
        box(10,y,190,8,ink);box(10,y,10,8,colors[i]);center(15,y+5.5,i+1)
        t(23,y+5.5,b['name'].upper(),10,colors[i]);t(61,y+5.5,'    '.join(b['ids']),10,cream)
        t(196,y+5.5,b['signature'],10,gold,'body','right')
    para(10,256,189,'Commit stacks. Show one move each. Choose a response secretly, then reveal together. Pay costs and drive. Resolve each bonus hex, then cooling and shots. Repeat until stacks run out. Shift together.',9.5)
    box(10,280,50,1,ink);t(63,282,'50 mm',9);t(200,282,'25 mm between hex centers',9,ink,'body','right')
    end('OVERPASS')
def mats(offset):
    for i,b in enumerate(fields[offset:offset+4]):
        d['rigs'][i]=b['name'].upper()
        d['pilots'][i]=b['pilot'].split(' ·')[0].split(' •')[0].split(' —')[0].upper()
        d['changes'][i]=notes[i+offset]
        d['dashboard'](i,b)
def decks(offset):
    for i,b in enumerate(fields[offset:offset+4]):
        items=[catalog[k] for k in b['ids']+[b['signatureId']]]
        p['row'](items[:3],13)
        p['row'](items[3:6],103)
        p['row'](items[6:],193)
        col=colors[i]
        box(75,193,126,88,ink)
        t(81,205,str(i+1)+'   '+b['name'].upper(),20,col,'title')
        t(195,205,'10 PT',10,cream,'brand','right')
        t(81,213,'   '.join(b['ids']+[b['signatureId']]),9,cream)
        y=224
        from reportlab.lib.utils import simpleSplit
        for s in [notes[offset+i], 'A legal shot pays even if it misses. A bad lock becomes Pass. Contact comes before gate rewards. Prevention never heals.', 'Turn spent cards sideways. Both Swerves exhaust together. Both Drafts exhaust together. Clear unused Free Up at cleanup.']:
            for line in simpleSplit(s,'body',9.5,112*mm):
                t(81,y,line,9.5,cream);y+=4.5
            y+=3
        assert y<279,y
        end(b['name'].upper()+'    /    '+('ALTERNATE' if offset else 'OVERPASS'))
with TemporaryDirectory() as temp:
    tmp=Path(temp)
    d['start_pdf'](str(tmp/'pieces'))
    setup()
    mats(0)
    d['shared'](True)
    d['rules']()
    p['sheet'](p['hand']*4,True,'FOUR HANDS')
    decks(0)
    p['sheet'](p['hand']*4,True,'SMALL BACKS',True)
    mats(4)
    decks(4)
    d['start_pdf'].__globals__['c'].save()
    r=PdfReader(tmp/'pieces.pdf',strict=True)
    assert len(r.pages)==38,len(r.pages)
    w=PdfWriter()
    w.append(r,pages=(0,12),outline_item='Setup, dashboards and rules')
    w.append('print-tracks/figure8.pdf',outline_item='Board')
    for a,b,name in [(12,19,'Hands'),(19,23,'Overpass'),(23,30,'Hand backs'),(30,38,'Alternates')]:
        w.append(r,pages=(a,b),outline_item=name)
    w.add_metadata({'/Title':'Outrunners • Overpass'})
    path=out/'Overpass.pdf'
    w.write(path)
    pages=PdfReader(path,strict=True).pages
    assert len(pages)==43
    assert sum(x.extract_text().count('OUTRUNNERS') for x in pages[17:24])==104
    for n,i in enumerate([24,25,26,27,39,40,41,42]):
        assert all(k in pages[i].extract_text() for k in fields[n]['ids'])
    for i in range(7):
        assert pages[28+i].get_contents().get_data().count(b'/FormXob.art_pieces_back.png Do')==pages[17+i].extract_text().count('OUTRUNNERS')
    folder=Path('art/replay');folder.mkdir(exist_ok=True)
    for i in range(2,7):
        subprocess.run(['pdftoppm','-f',str(i),'-singlefile','-scale-to','1485','-png',str(path),str(folder/str(i))],check=True)
    print(path,path.stat().st_size)

