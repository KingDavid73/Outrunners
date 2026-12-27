"""Build the four-seat Sprint Ring print kit after build-pieces.mjs."""
import runpy, math, re
from pathlib import Path
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit
from pypdf import PdfReader,PdfWriter
p=runpy.run_path('build-card-proof.py')
def start_pdf(name):
    global c
    p['start'](name)
    c=p['start'].__globals__['c']
ink,gold,cream=p['ink'],p['gold'],p['cream']
colors=['#64cdff','#c196ff','#ff8752','#ffda56']
pilots=['MARA VOSS','IRI VALE','DAX ROOK','SOL RENN']
rigs=['AFTERBURN','NEEDLE','SHIFTBREAKER','LONGLIGHT']
changes=['Boost and Burst cost 2 heat. Up is free. Stack 8 Forward in fifth.','3 turns in gears 2–4. Cool 2 per new checkpoint. Both Downs cool 3.','Swerve costs 1. Keep heading on a Rub in gears 1–3. Both Downs cool 3.','Up is free. Each nonfinal lap, cool 2 and ready your chosen Reserve.']
def box(x,y,w,h,col):p['box'](x*mm,(297-y-h)*mm,w*mm,h*mm,col)
def t(x,y,s,z=10,col=ink,f='body',a='left',limit=0):
    p['txt'](x*mm,(297-y)*mm,str(s),z,f,col,a,limit*mm)
def center(x,y,s,z=10,col=ink,f='body',limit=0):t(x,y,s,z,col,f,'center',limit)
def pic(src,x,y,w,h):
    p['image']((src,0,1) if isinstance(src,str) else src,x*mm,(297-y-h)*mm,w*mm,h*mm)
def badge(i,x,y,w):pic(('art/pieces/badges.png',i,5),x,y,w,w)
def poly(points,col,line=None,sw=.3,clip=False):
    path=c.beginPath()
    for j,(x,y) in enumerate(points):(path.lineTo if j else path.moveTo)(x*mm,(297-y)*mm)
    path.close()
    if clip:c.clipPath(path,fill=0,stroke=0);return
    c.setFillColor(HexColor(col));c.setStrokeColor(HexColor(line or col));c.setLineWidth(sw*mm)
    c.drawPath(path,fill=1,stroke=int(bool(line)))
def hexagon(x,y,w):
    return [(x+w/math.sqrt(3)*math.cos(math.radians(i*60-30)),y+w/math.sqrt(3)*math.sin(math.radians(i*60-30))) for i in range(6)]
def title(name,tag):
    box(10,10,190,15,ink);box(10,24,190,1,gold)
    t(14,20.6,name,21,cream,'title');t(196,20,tag,10,gold,'brand','right')
def end(name):p['page']('OUTRUNNERS    /    '+name)
def paragraph(x,y,w,s,z=10):
    for line in simpleSplit(s,'body',z,w*mm):
        t(x,y,line,z);y+=z*.46
    return y
def strip(x,y,w,h,label,vals,icon,accent=gold,head=32):
    box(x,y,w,h,ink);badge(icon,x+1,y+(h-7)/2,7)
    t(x+9,y+h/2+1.2,label,9,accent,'body','left',head-10)
    vals=vals.split();d=(w-head)/len(vals)
    for j,v in enumerate(vals):
        l=x+head+j*d
        box(l+.25,y+.4,d-.5,h-.8,'#263e4d')
        if label in ['GEAR','HULL','HEAT','NEXT','LAPS','FOCUS','PHASE','STEP']:
            t(l+d-1,y+h/2+1.4,v,10,cream,'body','right',max(d-10.4,2.45))
        else:center(l+d/2,y+h/2+1.4,v,10,cream,'body',d-1)
def chip(x,y,w,h,col,i,label):
    box(x,y,w,h,col);box(x+.45,y+.45,w-.9,h-.9,ink)
    a=min(w-1,h-4.6)
    if i!=None:badge(i,x+(w-a)/2,y+.6,a)
    center(x+w/2,y+h-1.3 if i!=None else y+h/2+1.4,label,8 if i!=None else 11,cream,'body',w-1.4)
def guide():
    title('FOUR-PLAYER SETUP','FURNACE RUN   /   0.6')
    pic('art/furnace-run/tracks/sprint.png',10,28,190,72)
    box(10,89,190,11,ink);t(14,96.5,'SHIFT BELL OVAL',16,cream,'title');t(196,96,'SPRINT RING   /   CLOCKWISE',10,gold,'body','right')
    y=109
    for head,text in [
    ('Print and cut','Use A4, single-sided at 100%. Measure the strip below. Trim the two track halves along their dark edges, butt the center edges together and tape the underside. Cut out the cars, markers and cards. Keep each dashboard and its reference together.'),
    ('Deal four hands','Give each driver 8 Forward, 3 Left, 3 Right, one of each of the 10 actions and both tuning cards. Set Pit aside on this circuit. Pair every card with a same-size back in a sleeve or glue to opaque stock. Keep all hidden cards indistinguishable.'),
    ('First race','For one basic lap, set aside the rigs, tuning, Utility and Reserve. Keep 7 Forward, 2 Left, 2 Right and the 7 basic responses. Use the base dashboard values. Choose different grid slots with all noses pointing right. Mark Start, gear 1, heat 0, hull 6 and zero laps.'),
    ('First Grid','For a two-lap starter race, use the complete hands except Pit. Deal each driver the six matching rig cards below. Apply the colored dashboard notes. Start at full hull. Put two charges on each Pulse. Hide one tuning under each engine and set the other aside face down.')]:
        t(10,y,head.upper(),14,ink,'title');y=paragraph(10,y+5,189,text,9.6)+4
    assert y<208,y
    t(10,209,'PRINT ORDER',11,ink,'title')
    t(42,209,'2–3 Track    /    4–7 Drivers    /    8 Tokens    /    9–14 Rules    /    15–24 Cards    /    25–34 Backs',9,ink,'body','left',157)
    for i in range(4):
        y=216+i*9;box(10,y,190,8,ink);box(10,y,10,8,colors[i]);center(15,y+5.5,i+1)
        t(23,y+5.5,pilots[i]+'  /  '+rigs[i],9,colors[i]);t(112,y+5.5,'    '.join(a[-2] for a,_ in p['rig'][6*i:6*i+6]),10,cream)
    paragraph(10,260,190,'Show one move, choose one response secretly, reveal together and drive. Repeat until stacks run out. Shift together. The first lap starts at the line. Cross 1, 2 and 3 in order, then finish. See the enclosed rules for contact and ties.',9.5)
    box(10,280,50,1,ink);t(63,282,'50 mm',9);t(200,282,'4 drivers   /   1 board   /   No dice',9,ink,'body','right')
    end('SETUP')
def board(side,preview=False,show_grid=True):
    c.saveState()
    if preview:
        c.setPageSize((328*mm,271*mm));c.translate(59*mm,-13*mm);poly([(-59,13),(269,13),(269,284),(-59,284)],ink,clip=True)
    else:
        c.translate((82 if side==0 else -82)*mm,0)
        x=105 if side else -59
        poly([(x,13),(x+164,13),(x+164,284),(x,284)],ink,clip=True)
    pic('art/furnace-run/tracks/sprint.png',-98,13,406,271)
    box(-59,13,328,11,ink)
    t(-55,21,'SHIFT BELL OVAL',17,cream,'title');t(265,20.5,'SPRINT RING    /    CLOCKWISE',11,gold,'brand','right')
    w=25;dy=w*math.sqrt(3)/2
    cells=[]
    for r in range(-5,6):
        for q in range(-5,6):
            if 2<=max(abs(q),abs(r),abs(q+r))<=5:
                x=105+w*(q+r/2);y=148.5+r*dy
                cells.append((q,r,x,y))
                poly(hexagon(x,y,w),'#2c414e' if (q-r)%3 else '#334a58','#8a9ca2',.35)
    assert len(cells)==84
    for q,r,x,y in cells:
        for i,(dq,dr) in enumerate([(1,0),(0,1),(-1,1),(-1,0),(0,-1),(1,-1)]):
            if not any((a,b)==(q+dq,r+dr) for a,b,_,_ in cells):
                u,v=hexagon(x,y,w)[i],hexagon(x,y,w)[(i+1)%6]
                c.setLineWidth(.9*mm);c.setStrokeColor(HexColor(cream));c.line(u[0]*mm,(297-u[1])*mm,v[0]*mm,(297-v[1])*mm)
        if show_grid and -5<=r<=-2 and q==(-r)//2-1:
            box(x-6,y-3.5,12,7,ink);center(x,y+1.4,chr(65+r+5)+' →',10,cream,'sym')
    # A line slightly before the center also counts arrival exactly on the axis.
    for i in range(4):
        c.saveState();c.translate(105*mm,148.5*mm);c.rotate(-90*i);c.translate(-105*mm,-148.5*mm)
        lo,hi=(148.5-5.55*dy,148.5-1.55*dy) if i%2==0 else (11,111)
        for j in range(40):
            for k in range(2):box(102+k*1.2,lo+j*(hi-lo)/40,1.21,(hi-lo)/40+.03,(cream if not i else gold) if (j+k)%2==0 else ink)
        c.restoreState()
    for x,y,label in [(105,28,'START / FINISH  →'),(252,148.5,'1  ↓'),(105,270,'2  ←'),(-42,148.5,'3  ↑')]:
        a=39 if x==105 else 16;box(x-a/2,y-4,a,8,ink);center(x,y+1.6,label,11,gold,'sym')
    box(85,137,40,22,ink);center(105,146,'OUTRUNNERS',14,cream,'brand');center(105,154,'1   ›   2   ›   3',12,gold)
    box(-59,274,328,10,ink)
    t(-54,281,'GRID    /    A – D   •   Face right',10,cream);t(264,281,'Cross the stripe in the arrow direction. Count each bonus hex.',10,cream,'body','right')
    c.restoreState()
    if not preview:end(('RIGHT' if side else 'LEFT')+' HALF    /    TRIM TO THE DARK EDGE')
def dashboard(i,custom=None):
    col=colors[i]
    pic('art/pieces/dash.png',10,10,190,156)
    box(14,14,182,11,ink);box(14,14,12,11,col)
    center(20,22,i+1,16,ink,'title');t(29,22,rigs[i],17,col,'title');t(192,21.8,pilots[i],14,cream,'brand','right')
    values=lambda v:' '.join(map(str,v))
    rows=[('GEAR','1 2 3 4 5',0),('MOVES','3 4 5 6 7',14),('TURNS','1 2 2 2 0',13),('HEAT','0 1 2 3 4 5 6 7',1),('HULL','0 1 2 3 4 5 6 7 8 9 10',2),('NEXT','Start 1 2 3 Finish',3),('LAPS','0 1 2 3 4 5',4)]
    if custom:
        rows=[('GEAR',values(range(1,len(custom['moves'])+1)),0),('MOVES',values(custom['moves']),14),('TURNS',values(custom['turns']),13),('HEAT',values(range(custom['heat']+1)),1),('HULL',values(range(custom['hull']+1)),2),('NEXT','1 2 3 4 Finish',3),('LAPS','0 1 2 3 4 5',4)]
    for j,(name,vals,ic) in enumerate(rows):
        strip(16,60+j*11,178,11,name,vals,ic,col)
    if custom and not custom['focus']:
        box(16,137,76,11,ink);t(19,144,'NO FOCUS',9,col)
    else:strip(16,137,76,11,'FOCUS','0 1 2',5,col)
    strip(92,137,102,11,'FLAGS','Free↑ Force↓ Stop Wreck',19,col,24)
    box(16,148,178,12,ink)
    if custom:
        t(19,153,'GEAR 1    /    No heat.       GEARS 2+    /    Brake +1      Swerve +{swerve}      Boost or Burst +{boost}      Up +{up}'.format(**custom),9,cream)
        t(19,158,'{hull} hull    /    {heat} heat cap    /    {ammo} charges    /    {signature} once per race'.format(**custom),9,col)
    else:
        t(19,153,'BASIC    /    6 hull    •    6 heat cap    •    Gear 1 always clears heat.',9,cream)
        t(19,158,'FIRST GRID    /    '+('6 hull    •    7 heat cap' if i==3 else '7 hull    •    6 heat cap')+'    /    '+('Pulse' if i in (0,2) else 'Vent'),9,col)
    box(10,166,190,11,col);t(14,173.5,changes[i],10,ink,'body','left',181)
    box(10,177,190,50,ink)
    for j,(head,lines) in enumerate([
      ('DRAFT   /   SAME FACING',['Use the first occupied hex ahead.','1   Forward diagonal, keep facing.','2   +1 straight. Free Up if still right','     behind and facing the same way.','3   Up to +2 straight. Stop short.']),
      ('CONTACT   /   PER HEX',['All in first gear: harmless.','Rub: lose 1 hull, swap headings.','Head-on or 3+: lose 2 and stop.','Wall: lose 1, gain 1 heat and stop.','Damaging contact ends bonuses.']),
      ('SHIFT   /   REVEAL FINGERS',['0   Hold.   1   Up, +1 unless free.','2   Down, cool 2.','3   Double Down from gear 3+.','     Pay 2 heat, then cool 2 once.','No Up while sharing a hex.'])]):
        x=14+j*62;t(x,185,head,11,col,'title')
        for k,line in enumerate(lines):
            if custom:line=line.replace('cool 2','cool '+str(custom['down'])).replace('Up, +1 unless free','Up, +1 unless free' if custom['up'] else 'Up, no heat')
            t(x,192+k*5,line,8.4,cream,'body','left',58)
    t(14,222,'Overflow costs 1 hull each time. Mark one forced Down without cooling. '+('Top gear 4 allows Swerve and sideways Draft.' if custom and len(custom['moves'])==4 else 'Gear 5 forbids Swerve and sideways Draft.'),8.5,gold,'body','left',182)
    for j,(lab,ic) in enumerate(zip(['Gear','Heat','Hull','Next','Lap','Focus','Free','Force','Stop','Wreck','Ammo','Ammo','Boost','Draft','Turn'],[0,1,2,3,4,5,10,11,17,18,6,6,12,14,13])):
        chip(10+j*12.7,231,10,9.8,col,ic,lab)
    t(10,251,'HIDDEN CHOICES',11,ink,'title');t(51,251,'Target, Focus and Signature. Use a dash for each unused choice. Hide all three under your action.',8,ink,'body','left',149)
    for j,(lab,ic) in enumerate(zip(['–','1','2','3','4','–','−1','−2','–','YES'],[23]*5+[5]*3+[24]*2)):
        chip(10+j*14,254,13,15,col,ic,lab)
    for j,(lab,ic) in enumerate([('Guard',16),('Shield',21),('Credit',22)]):chip(155+j*15,254,14,15,col,ic,lab)
    paragraph(10,276,189,'Place markers to the left of each value. Add Force on overflow. Turn spent actions sideways. Keep unused markers aside. Focus and Signature choices are for advanced builds.',8.6)
    end('PLAYER '+str(i+1)+'    /    '+rigs[i])
def car(i,x,y,w,h,garage=False,themed=False,form='fleet',reverse=()):
    col=colors[i];box(x,y,w,h,col);box(x+.45,y+.45,w-.9,h-.9,ink)
    c.saveState();c.translate((x+w/2)*mm,(297-y-h/2-1)*mm)
    if (i in reverse if themed else i!=0):c.rotate(180)
    a=w-1;b=h-3
    path=c.beginPath();path.rect(-a*mm/2,-b*mm/2,a*mm,b*mm);c.clipPath(path,stroke=0)
    k=i if garage else [0,2,1,3][i]
    if themed:c.translate((-a/2-i*a)*mm,-b*.5*mm);c.scale(a*4*mm,b*mm)
    else:c.translate((-a/2-k*a)*mm,-1.5*b*mm);c.scale(a*4*mm,b*2*mm)
    c.doForm(form);c.restoreState()
    poly([(x+.7,y+3.7),(x+w/2,y+.3),(x+w-.7,y+3.7)],col)
    box(x+w-4.8,y+h-4.6,4.8,4.6,col);center(x+w-2.4,y+h-1,i+1,9,ink)
def shared(eight=False,course=None,art=None,fleet=None,reverse=()):
    title('RACE CONTROL',(course or ('CROSSROADS EIGHT' if eight else 'SPRINT RING'))+'   /   4 CARS')
    c.beginForm('fleet',0,0,1,1);c.drawImage(fleet or 'art/pieces/cars.png',0,0,1,1);c.endForm()
    for i in range(4):
        x=10+i*48;car(i,x,30,12,19,eight,fleet,reverse=reverse);car(i,x+14,30,12,19,eight,fleet,reverse=reverse);car(i,x+28,30,9,14,eight,fleet,reverse=reverse)
        t(x,54,str(i+1)+('' if eight else '   '+rigs[i]),10,ink,'title')
    paragraph(10,61,190,'Cut out one car per player. The triangle is the nose. The second copy is a spare. Use the small cars in traffic. Keep each heading pointed through a flat side of the hex.',9)
    strip(10,72,154,13,'PHASE','Plan Show Choose Drive Shift',19,gold,24)
    strip(10,85,154,13,'STEP','1 2 3 4 5 6 7 8',14,gold,24)
    chip(168,76,10,10,gold,19,'Phase');chip(185,76,10,10,gold,14,'Step')
    paragraph(10,104,190,'Repeat Show, Choose and Drive for each step. Shift only when all stacks are done. Reset Step to 1 after planning. Resolve normal movement, then each bonus hex, cooling and shots.',9)
    for j,x in enumerate([56,154]):
        shape=hexagon(x,167,90)
        c.saveState();poly(shape,ink,clip=True)
        pic(('art/pieces/'+art+'.png' if art else 'art/pieces/salt.png' if course=='THE SALTWORKS' else 'art/pieces/bells.png' if course=='THE BELL RUN' else 'art/pieces/pilots.png',7+j,3),x-80,114,160,106)
        c.setFillColor(HexColor(ink));c.setFillAlpha(.48);c.rect((x-46)*mm,183*mm,92*mm,-106*mm,fill=1,stroke=0);c.restoreState()
        center(x,172,'AB'[j],28,cream,'title')
        for k in range(6):
            a=k*math.pi/3;center(x+40*math.cos(a),168.4+40*math.sin(a),str(k+1),10,gold)
        chip(x-7,222,14,14,gold,None,'AB'[j])
    paragraph(10,243,190,'If a hex gets crowded, leave A or B on the board. Move every car there to the matching enlarged hex. Keep the numbers upright and preserve each heading. Return cars as soon as they fit.',9)
    box(10,255,190,28,ink);t(14,263,'FINISH ORDER',12,gold,'title')
    for j in range(4):
        x=14+j*46;t(x,276,str(j+1),16,cream,'title');box(x+6,266,36,13,cream)
    end('CARS    /    TURN STRIP    /    SHARED HEXES')
def rules():
    # Set the tabletop rules directly from the current handbook.
    source=Path('TABLETOP_RULES.md').read_text(encoding='utf8').split('## 11.')[0]
    def clean(s):
        return re.sub(r'\[([^\]]+)\]\([^)]*\)',r'\1',s).replace('**','').replace('•','·').replace('→','>').strip()
    def new():
        title('TABLETOP RULES','OUTRUNNERS   /   0.6');return 33
    y=new()
    for raw in source.splitlines():
        if not raw or raw.startswith(('# ','[Four','|---')):continue
        if raw.startswith('## '):
            if y>248:end('RULES');y=new()
            box(10,y-3,190,9,ink);t(13,y+3.7,clean(raw[3:]).upper(),13,cream,'title');y+=13;continue
        if 'flip the heat marker to its warning side' in raw:raw=raw.replace('flip the heat marker to its warning side','place the Force marker on the dashboard')
        table=raw.startswith('|')
        text=clean(raw.strip('|').replace(' | ','    /    ').removeprefix('> '))
        lines=simpleSplit(text,'body',9.5,183*mm);h=4.25*len(lines)+1.5
        if y+h>284:end('RULES');y=new()
        if table:box(10,y-3.6,190,h-.35,'#e8eef0')
        for l in lines:t(13,y,l,9.5);y+=4.25
        y+=1.5
    end('RULES')
if __name__=='__main__':
    start_pdf('OUTRUNNERS-TABLE')
    guide()
    board(0);board(1)
    for i in range(4):dashboard(i)
    shared()
    rules()
    c.save()
    p['start']('SPRINT-PREVIEW')
    c=p['start'].__globals__['c']
    board(0,True);c.save()
    # Same format as the previous proof. Include exactly four hands and the four preset rigs.
    p['start']('OUTRUNNERS-FOUR-CARDS')
    for back in (False,True):
        suffix=' BACKS' if back else ''
        p['sheet'](p['hand']*4,True,'FOUR HANDS'+suffix,back)
        p['sheet'](p['rig'][:24],False,'FIRST GRID'+suffix,back)
    p['start'].__globals__['c'].save()
    w=PdfWriter()
    for file,count in [('TABLE',14),('FOUR-CARDS',20)]:
        r=PdfReader('OUTRUNNERS-'+file+'.pdf',strict=True)
        assert len(r.pages)==count
        w.append(r)
    w.add_metadata({'/Title':'Outrunners • Four-player print kit'})
    w.write('OUTRUNNERS-FOUR-PLAYER.pdf')
    r=PdfReader('OUTRUNNERS-FOUR-PLAYER.pdf',strict=True)
    assert len(r.pages)==34
    assert sum(page.extract_text().count('OUTRUNNERS') for page in r.pages[14:24])==128

    for i in range(10):
        front=r.pages[14+i]
        back=r.pages[24+i]
        assert back.get_contents().get_data().count(b'/FormXob.art_pieces_back.png Do')==front.extract_text().count('OUTRUNNERS')
        assert 'OUTRUNNERS' not in back.extract_text()

