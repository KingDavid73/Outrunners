"""Run after node build-pieces.mjs. Requires ReportLab and Windows fonts."""
from pathlib import Path
from html import unescape
import re
from reportlab import rl_config
rl_config.useA85=0
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.units import mm
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit

for key,font in [('title','impact'),('body','arialbd'),('brand','arialbi'),('sym','seguisym')]:
    fm.registerFont(TTFont(key,'C:/Windows/Fonts/'+font+'.ttf'))
html=Path('PIECES.html').read_text(encoding='utf8')
def cards(group):
    section=html.split('<main id="'+group+'">')[1].split('</main>')[0]
    for card in re.findall(r'<article.*?</article>',section,re.S):
        text=[unescape(t.strip()) for t in re.findall(r'>([^<>]+)<',card) if t.strip()]
        src=re.search('src="(.*?)"',card)[1]
        offset=re.search('left:([-.0-9]+)%;top:([-.0-9]+)%',card)
        n=4 if group=='hand' else 3
        art=(src,round(-float(offset[2])/104)*n+round(-float(offset[1])/104),n) if offset else (src,0,1)
        yield text,art
hand=list(cards('hand'))
rig=list(cards('rig'))
unique=list(dict((a[-2],(a,b)) for a,b in hand).values())
assert (len(hand),len(unique),len(rig))==(26,15,96+12*len(list(Path('planets').glob('*.json'))))
ink='#101b25'
cream='#fff1d1'
gold='#e9b15b'
palette={'Move':('#83dbf3',14),'Action':('#ff975a',13),'Tuning':('#c5e67c',24),'Driver':('#88dddd',5),'Frame':('#ffad60',2),'Engine':('#ff9763',0),'Tires':('#c5e67c',13),'Body':('#83e3bc',16),'Utility':('#a7caff',15),'Signature':('#ffd469',24)}
def box(x,y,w,h,color):
    c.setFillColor(HexColor(color));c.rect(x,y,w,h,fill=1,stroke=0)
def txt(x,y,s,size,font='body',color=cream,align='left',limit=0):
    if limit:size=min(size,size*limit/max(.01,fm.stringWidth(s,font,size)))
    c.setFillColor(HexColor(color));c.setFont(font,size)
    {'left':c.drawString,'center':c.drawCentredString,'right':c.drawRightString}[align](x,y,s)
def image(info,x,y,w,h):
    src,i,n=info
    c.saveState()
    p=c.beginPath();p.rect(x,y,w,h);c.clipPath(p,stroke=0)
    z=1.04 if n in (3,4) else 1
    a,b=w*z,h*z
    key=src.replace('/','_')
    if not c.hasForm(key):
        c.beginForm(key,0,0,1,1)
        c.drawImage(src,0,0,1,1)
        c.endForm()
    c.translate(x+(w-a)/2-a*(i%n),y+(h-b)/2-b*(n-1-i//n))
    c.scale(a*n,b*n);c.doForm(key)
    c.restoreState()
def icon(i,x,y,size):
    image(('art/pieces/badges.png',i,5),x,y,size,size)
def panel(x,y,w,h,color):
    box(x,y,w,h,gold);box(x+.6,y+.6,w-1.2,h-1.2,color)
def copy(text,x,y,w,h,sz):
    while True:
        lines=sum([simpleSplit(t,'body',sz,w) for t in text.split('\n')],[])
        if len(lines)*sz*1.18<=h:break
        sz-=.1
    assert sz>=7.5,(text,sz)
    for j,line in enumerate(lines):
        txt(x,y+h/2+(len(lines)-1-2*j)*sz*.59-sz*.33,line,sz,'body',ink)
def face(card,w,h,mini):
    a,art=card
    kind=a[0];color,ic=palette[kind]
    image(('art/pieces/frame.png',0,1),0,0,w,h)
    m=9 if mini else 12
    W=w-2*m
    if mini:
        name,rules=a[-2:];symbol=a[-3];cost=a[1] if len(a)==5 else ''
        code='M' if kind=='Move' else 'AC' if kind=='Action' else 'TN'
        code+=str([b for b,_ in unique if b[0]==kind].index(a)+1).zfill(2)
        top=h-27;bottom=79
        txt(m+3,h-20,kind.upper(),8,'body',color)
        if cost:
            icon(1,w-m-14,h-23,13);txt(w-m-16,h-20,cost,8,'body',cream,'right')
        panel(m,bottom,W,top-bottom,gold)
        image(art,m+1,bottom+1,W-2,top-bottom-2)
        box(m,57,W,22,color)
        box(m+1,58,25,25,ink)
        if name=='Brake':
            for dx in (8,15):box(m+dx,64,4,13,cream)
        else:txt(m+13.5,63,symbol,17,'sym',cream,'center',23)
        txt(m+30,62,name.upper(),14,'title',ink,'left',W-33)
        panel(m,20,W,36,cream)
        copy(rules,m+4,21,W-8,34,8.6)
    else:
        kind,cost,name,rules,code,brand=a
        top=h-39;bottom=106
        txt(m+2,h-29,name.upper(),16,'title',cream,'left',W-4)
        panel(m,bottom,W,top-bottom,gold)
        image(art,m+1,bottom+1,W-2,top-bottom-2)
        box(m,86,W,20,color);box(m+1,87,18,18,ink)
        icon(ic,m+2,88,16)
        txt(m+22,92,kind.upper(),9,'body',ink)
        txt(w-m-4,92,cost.upper(),8.3,'body',ink,'right',W-79)
        panel(m,24,W,61,cream)
        if rules.startswith('+1 '):rules=rules.replace(' −','\n−')
        if kind=='Frame':rules=re.sub(r'\. (\d hull)',r'.\n\1',rules)
        copy(rules,m+6,26,W-12,57,10)
    txt(m+2,m+2,code,6.3,'body',color)
    txt(w-m-2,m+2,'OUTRUNNERS',6.5,'brand',cream,'right')
def row(items,y,mini=False,backs=False):
    w,h=(44*mm,60*mm) if mini else (62*mm,88*mm)
    cols=4 if mini else 3
    for i,item in enumerate(items):
        x=(A4[0]-cols*w-(cols-1)*2*mm)/2+i*(w+2*mm)
        c.saveState();c.translate(x,A4[1]-y*mm-h)
        if backs:image(('art/pieces/back.png',0,1),0,0,w,h)
        else:face(item,w,h,mini)
        c.restoreState()
def page(label):
    txt(A4[0]/2,5*mm,label+'    /    A4    /    100%',7,'body',ink,'center');c.showPage()
def sheet(items,mini,label,backs=False):
    n,r,dy=(4,4,62) if mini else (3,3,90)
    for j in range(0,len(items),n*r):
        for i in range(r):
            k=j+i*n
            row(items[k:min(k+n,len(items))],13+dy*i,mini,backs)
        page(label+'    '+str(j//(n*r)+1))
def start(name):
    global c
    c=Canvas(name+'.pdf',pagesize=A4,pageCompression=1)
    c.setTitle('Outrunners • Furnace Run • '+name)
if __name__ == '__main__':
    start('OUTRUNNERS-PROOF')
    row([rig[i] for i in [0,1,5]],10)
    for i,indices in enumerate([[1,0,2,3],[4,5,6,7],[8,9,13,14]]):
        row([unique[j] for j in indices],100+i*62,True)
    page('FURNACE RUN    /    CARD PROOF')
    c.save()
    start('OUTRUNNERS-CARDS')
    sheet(hand,True,'DRIVING HAND   /   ONE SET PER PLAYER')
    sheet(rig,False,'GARAGE + SIGNATURES')
    sheet(hand,True,'SMALL BACKS',True)
    sheet(rig,False,'LARGE BACKS',True)
    c.save()
