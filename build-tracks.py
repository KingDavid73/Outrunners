"""Export the expansion boards at a fixed 25 mm neighbor distance."""
import runpy,json,subprocess,math
from pathlib import Path
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from pypdf import PdfReader,PdfWriter
from PIL import Image

draw=runpy.run_path('build-table-kit.py')
box,t,center,pic,poly,hexagon,strip,chip,paragraph,title=[draw[k] for k in 'box t center pic poly hexagon strip chip paragraph title'.split()]
ink,gold,cream=map(draw.get,['ink','gold','cream'])
sets={p.stem:json.loads(p.read_text(encoding='utf-8-sig')) for p in sorted(Path('planets').glob('*.json'))}
root=Path('print-tracks')
root.mkdir(exist_ok=True)
node="""
import {createRace,road,DIRECTIONS} from './prototype-engine.js';
import {tracks} from './prototype-data.js';
const data={};
for(const id of ['ring','road','figure8','city','rally','aerie','brine',...EXPANSION_IDS]){
 const def=tracks[id],race=createRace(4,1,id,'starter');
 const cells=[];
 for(let q=-30;q<=30;q++)for(let r=-30;r<=30;r++)if(road(q,r,id))cells.push([q,r]);
 data[id]={...def,road:cells,slots:race.cars.map(c=>[c.q,c.r,c.facing,c.started])}
}
console.log(JSON.stringify({data,dirs:DIRECTIONS}))
"""
node=node.replace("EXPANSION_IDS",json.dumps(list(sets)))
src=json.loads(subprocess.check_output(['node','--input-type=module','-e',node]))
dirs=src['dirs']
specs={
**{k:(v['course'],v['color'],542,376,2,2,k.upper()+'    /    1   >   2   >   3   >   4   >   F',
       'Enter '+v['gates']+' zones 1 to 4 in order, then enter green F. '+v['guide']) for k,v in sets.items()},
'brine':('The Saltworks','#86efde',542,376,2,2,'BRINE    /    1   >   2   >   3   >   4   >   F',
'Enter teal zones 1 to 4 in order, then enter green F. Orange crystal hexes are Rough. The paved roads skirt the salt beds.'),
'aerie':('The Bell Run','#ffcb64',542,376,2,2,'AERIE    /    1   >   2   >   3   >   4   >   F',
'Follow gates 1 to 4. Gold arrows mark ramps. Their matching rings are three hexes ahead. Use the lower road to bypass the jumps.'),
'ring':('Outer Freight Loop','#ff925b',528,468,3,2,'CLOCKWISE    /    1   >   2   >   3   >   FINISH',
'Grid A, B and C begin with gate 1 due. D crosses Start first. The first Start crossing from D does not earn a lap.'),
'road':('Furnace Run','#ffac55',564,426,3,2,'CLOCKWISE    /    START   >   1   >   2   >   3   >   FINISH',
'All four cars cross Start first. Teal hexes form the optional pit lane. Use the Pit response from the four-player kit and follow section 7 of the rules.'),
'figure8':('Transfer Junction','#5ee6e3',434,376,2,2,'1   >   2   >   3   >   4   >   CENTER FINISH',
'Both loops share the same road surface. Resolve contact normally at the crossing. The center only scores after gate 4. From D, plan a Right first to stay on road.'),
'city':('Ninefold Dispatch','#ff91ce',564,392,3,2,'1 + 2 + 3 IN ANY ORDER    /    RETURN TO F',
'Visit each district once in any order. Mark each visit on your City strip. Re-enter F after collecting all three. One route only. From A, turn on your first move.'),
'rally':('Ashcut Ascent','#a2ddff',740,244,4,1,'ONE STAGE    /    1   >   2   >   3   >   4   >   FINISH',
'Start on the left and finish at the far right. The route is one stage. Do not refresh lap abilities. Use the four-gate strips in place of Next.')}
dy=25*math.sqrt(3)/2
def start(file):
    global c
    draw['start_pdf'](str(root/file));c=draw['start_pdf'].__globals__['c']
def page(w,h):
    c.setPageSize((w*mm,h*mm))
    c.translate(0,(h-297)*mm)
def segment(a,b,sw,col):
    c.setStrokeColor(HexColor(col));c.setLineWidth(sw*mm)
    c.line(a[0]*mm,(297-a[1])*mm,b[0]*mm,(297-b[1])*mm)
def label(x,y,s,col,wide=13):
    box(x-wide/2,y-4,wide,8,ink);center(x,y+1.6,s,12,col,'sym',wide-1)
def check(a,b,col):
    segment(a,b,2.25,ink)
    for j in range(0,8,2):
        f=lambda n:tuple(u+(v-u)*n/8 for u,v in zip(a,b))
        segment(f(j),f(j+1),1.55,col)
def gate(a,b):
    q,r=a;Q,R=b
    if id=='road':
        if q<0<=Q and max(r,R)<=-7:return 0
        if r<-5<=R and min(q,Q)>=6:return 1
        if q>0>=Q and min(r,R)>=4:return 2
        if r>0>=R and max(q,Q)<=-5:return 3
    if id=='ring':
        if 2*q+r<0<=2*Q+R and r<0:return 0
        if r<0<=R and q>0:return 1
        if 2*q+r>0>=2*Q+R and r>0:return 2
        if r>0>=R and q<0:return 3
def coord(k):return (k['q'],k['r'])
def xy(a):
    q,r=a;return ox+25*(q+r/2),oy+dy*r
def render(show_grid=True):
    path='art/furnace-run/tracks/'+id+'.png'
    with Image.open(path) as im:ratio=im.width/im.height
    scale=max(W/ratio,H)
    c.saveState()
    poly([(0,0),(W,0),(W,H),(0,H)],ink,clip=True)
    # Center the scene in the open infield. Offsets and heights are in board mm.
    placement=sets.get(id,{}).get('scene',{})
    scale=placement.get('height',scale)
    left=placement.get('left',(W-scale*ratio)/2)
    top=placement.get('top',(H-scale)/2)
    assert left<=0 and top<=0 and left+scale*ratio>=W and top+scale>=H
    pic(path,left,top,scale*ratio,scale)
    pavement=sets.get(id,{}).get('surface',['#334a58','#2c414e'])
    rough=set(map(coord,track.get('rough',[])))
    assert rough<=cells and not rough.intersection(zones) and not rough.intersection(slots)
    walls=[];cuts=[[] for _ in range(4)]
    for a in cells:
        q,r=a;x,y=xy(a);points=hexagon(x,y,25)
        assert all(1<X<W-1 and 11<Y<H-11 for X,Y in points)
        col=pavement[0 if (q-r)%3==0 else 1]
        if a in rough:col='#ae4824'
        if a in pits:col='#0a7979'
        if a in zones:col='#246748' if zones[a]=='F' else zoneColor
        poly(points,col,'#98adb4',.35)
        for i,(dq,dr) in enumerate(dirs):
            b=(q+dq,r+dr);edge=points[i],points[(i+1)%6]
            if b not in cells:walls.append(edge);continue
            assert abs(math.dist(xy(a),xy(b))-25)<1e-6
            g=gate(a,b)
            if g!=None:cuts[g].append(edge)
    for a in rough:
        x,y=xy(a)
        poly(hexagon(x,y,22),'#984022','#ffb054',.8)
        for px,py,h in [(-3,2,7),(3,4,10)]:
            poly([(x+px-4,y+py),(x+px,y+py-h),(x+px+4,y+py)],cream)
        center(x,y+8,'ROUGH',7.5,cream)
    for key,nameHint,bg,edge,icon in sets.get(id,{}).get('themes',[]):
        for number,h in enumerate(track[key],1):
            a=coord(h);x,y=xy(a)
            assert a in cells and a not in centers
            poly(hexagon(x,y,22),bg,edge,.8)
            if icon in ('in','out'):
                center(x,y+1,str(number),23,cream,'title')
            elif icon=='target':
                c.setLineWidth(.9*mm);c.setStrokeColor(HexColor(cream))
                c.circle(x*mm,(299-y)*mm,4.5*mm)
                for dx,dy0 in [(1,0),(-1,0),(0,1),(0,-1)]:
                    segment((x+dx*2.5,y-2+dy0*2.5),(x+dx*7,y-2+dy0*7),1,cream)
            elif key=='pads':
                # Use vector bars so the Hold symbol prints even with limited font coverage.
                for dx in (-3.25,1.0):box(x+dx,y-6,2.25,8,cream)
            elif icon=='crate':
                box(x-6,y-6,12,8,cream);box(x-5,y-5,10,6,bg)
                for dx in [-3,0,3]:box(x+dx-.65,y-4,1.3,4,cream)
            else:center(x,y+.6,icon,19,cream,'sym')
            center(x,y+8,nameHint.upper(),7.3,cream)
    for a,b in walls:segment(a,b,.9,cream)
    for a in pits:
        x,y=xy(a);center(x,y+1.4,'PIT',10,cream,'brand')
    if id in ('road','ring'):
        for n,edges in enumerate(cuts):
            assert edges
            for a,b in edges:check(a,b,accent if n else '#ffffff')
            pts=[v for pair in edges for v in pair]
            x=sum(v[0] for v in pts)/len(pts);y=sum(v[1] for v in pts)/len(pts)
            dx,dr=[(1,0),(0,1),(-1,0),(0,-1)][n]
            if id=='ring' and n==0:
                label(*xy((5,-9)),'F →',cream)
            else:
                label(x+dx*12,y+dr*11,['F →','1 ↓','2 ←','3 ↑'][n],accent if n else cream)
    else:
        for a,k in centers.items():
            x,y=xy(a);box(x-6,y-6,12,12,ink);center(x,y+3,k,20,'#b5ffab' if k=='F' else accent,'title')
    for i,a in enumerate(slots if show_grid else []):label(*xy(a),'ABCD'[i]+' →',cream)
    if id=='aerie':
        for ramp in track['ramps']:
            q,r=coord(ramp);dq,dr=dirs[ramp['facing']]
            target=(q+3*dq,r+3*dr)
            assert target in cells and (q,r) in cells and not {target,(q,r)}.intersection(zones)
            assert target not in slots and (q,r) not in slots
            x,y=xy((q,r));tx,ty=xy(target)
            u,v=(tx-x)/75,(ty-y)/75
            def local(a,b):return (x+a*u-b*v,y+a*v+b*u)
            for a in range(14,63,5):segment(local(a,0),local(a+2.5,0),.85,gold)
            poly(hexagon(x,y,23),'#a64622',gold,.7)
            for a in [-6,0,6]:
                poly([local(a+b,h) for b,h in [(-4,-6),(0,-6),(4,0),(0,6),(-4,6),(0,0)]],gold)
            poly(hexagon(tx,ty,22),ink,gold,.7)
            c.setLineWidth(.7*mm);c.setStrokeColor(HexColor(gold))
            c.circle(tx*mm,(297-ty)*mm,7*mm,stroke=1,fill=0)
            center(tx,ty+1.6,'+3',11,gold)
    box(0,0,W,11,ink);box(0,H-11,W,11,ink)
    t(5,8,name.upper(),18,accent,'title');t(W-5,7.6,route if id in ('aerie','brine',*sets) else track['name'].upper()+'    /    '+route,11,cream,'brand','right')
    t(5,H-3.7,'GRID   A – D    /    FACE RIGHT',11,cream)
    t(W-5,H-3.7,foot,10,accent,'body','right')
    c.restoreState()
def key(i,j):return chr(65+j)+str(i+1)
def guide():
    page(210,297);title(name.upper(),id.upper() if id in ('aerie','brine',*sets) else track['name'].upper())
    s=min(188/W,112/H);left=105-W*s/2;top=30
    c.saveState();c.translate(left*mm,(297-top-297*s)*mm);c.scale(s,s);render();c.restoreState()
    for j in range(rows):
        for i in range(cols):
            x=left+i*tw*s;y=top+j*th*s
            c.setStrokeColor(HexColor('#ffffff'));c.setLineWidth(.8)
            c.rect(x*mm,(297-y-th*s)*mm,tw*s*mm,th*s*mm,fill=0,stroke=1)
            label(x+7,y+5,key(i,j),cream,12)
    y=top+H*s+9
    t(10,y,f'{cols} ACROSS    /    {rows} '+('ROW' if rows==1 else 'ROWS')+f'    /    {W} × {H} mm    /    {len(cells)} ROAD HEXES',12,ink,'title')
    y=paragraph(10,y+7,189,f'Print the next {rows*cols} A4 sheets single-sided at 100% on {orientation} paper. Verify the 50 mm line before trimming. Cut along the four edges of each picture. Keep tile codes on the reverse. Join matching edges without overlap and tape underneath.',9.4)
    y+=4;t(10,y,route,11,ink,'brand')
    y=paragraph(10,y+6,189,'Choose A–D and face right. '+notes,9.5)
    y=paragraph(10,y+2,189,foot,9.5)
    assert y<218,y
    if id in ('figure8','rally','city','aerie','brine',*sets):
        t(10,224,'DASHBOARD STRIPS',12,ink,'title')
        t(54,224,'Cover Next. '+('Place one matching token on each district as you visit it.' if id=='city' else 'Start at 1. Move the Next marker after each gate.'),9)
        palette=draw['colors']
        if id in ('aerie','brine',*sets):palette=[palette[i] for i in [0,2,1,3]]
        for k,col in enumerate(palette):
            yy=229+k*12
            strip(10,yy,134 if id=='city' else 178,11,'CAR '+str(k+1),'1 2 3 F' if id=='city' else '1 2 3 4 Finish',3,col)
            if id=='city':
                for z in range(3):chip(150+z*16,yy,13,11,col,7+z,str(z+1))
    else:
        t(10,227,'GATE CROSSINGS',13,ink,'title')
        paragraph(10,235,188,'Count a gate when the car moves across a checked edge in its marked direction. Diagonal crossings count too. Ignore reverse crossings and out-of-order gates. After gate 3, cross F to finish the lap. Start each additional lap with gate 1 due.',10)
    box(10,282,50,1,ink);t(64,284,'50 mm',9);t(200,284,'OUTRUNNERS    /    25 mm ACROSS FLATS',9,ink,'brand','right');c.showPage()
def build(web=None,only=None):
    global id,name,accent,W,H,cols,rows,route,notes,track,cells,slots,ox,oy,pits,zones,centers,zoneColor,foot,tw,th,pw,ph,orientation
    pack=PdfWriter()
    for id,(name,accent,W,H,cols,rows,route,notes) in specs.items():
        if only and id!=only:continue
        track=src['data'][id];cells=set(map(tuple,track['road']))
        slots=[(q,r) for q,r,f,started in track['slots'] if f==0]
        assert len(set(slots))==4 and set(slots)<=cells
        xs=[25*(q+r/2) for q,r in cells];ys=[dy*r for q,r in cells]
        ox=(W-max(xs)-min(xs))/2;oy=(H-max(ys)-min(ys))/2
        pits=set(map(coord,track.get('pit',[])))
        zones={};centers={}
        zoneColor={**{k:v['ink'] for k,v in sets.items()},'brine':'#12665f','aerie':'#7a5189','city':'#884370','rally':'#276997','figure8':'#13767b'}.get(id)
        if 'checkpoints' in track:
            for j,cp in enumerate(track['checkpoints']+[track['finish']]):
                q,r=coord(cp);k=str(j+1) if j<len(track['checkpoints']) else 'F'
                centers[q,r]=k
                for dq,dr in [[0,0]]+dirs:
                    a=(q+dq,r+dr)
                    if a in cells:
                        assert a not in zones
                        zones[a]=k
            assert not set(slots)&centers.keys()
        foot=('Forward + Pass on aligned arrows launches to +3. Bank turns there with Swerve.' if id=='aerie' else 'Enter a colored zone from outside it. Green F is the finish.' if zones else 'Cross checked edges in the arrow direction. F marks Start and Finish.')
        if id in sets:foot=sets[id]['foot']
        if id=='brine':foot='Each Rough entry    /    Gears 1–2 free    /    Gears 3–5 +2 heat    /    With Grip +1 instead'
        tw,th=W/cols,H/rows
        pw,ph=(297,210) if tw>190 else (210,297)
        orientation='landscape' if pw>ph else 'portrait'
        assert tw<=pw-20 and th<=ph-20
        if web:
            web(id,W,H,ox,oy,render,start,page)
            continue
        start(id+'-board');page(W,H);render();c.showPage();c.save()
        start(id);guide()
        for j in range(rows):
            for i in range(cols):
                page(pw,ph);x=(pw-tw)/2;y=(ph-th)/2
                c.saveState();poly([(x,y),(x+tw,y),(x+tw,y+th),(x,y+th)],ink,clip=True)
                c.translate((x-i*tw)*mm,(j*th-y)*mm);render();c.restoreState()
                center(pw/2,ph-5.8,name.upper()+'    /    '+key(i,j)+'    /    '+str(i+1)+' OF '+str(cols)+' ACROSS    /    ROW '+str(j+1)+'    /    100%',8)
                c.showPage()
        c.save()
        r=PdfReader(root/(id+'.pdf'),strict=True);assert len(r.pages)==1+rows*cols
        pack.append(r,outline_item=name)
        print(id,len(cells),len(zones),len(r.pages),orientation)
    if web or only:return
    pack.add_metadata({'/Title':'Outrunners / Race boards / A4'})
    pack.write('OUTRUNNERS-TRACKS.pdf')
if __name__=='__main__':build()
