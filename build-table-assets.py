"""Render the same vector print layouts at screen resolution. Requires Poppler."""
from pathlib import Path
from tempfile import TemporaryDirectory
from reportlab.lib.units import mm
import json, runpy, subprocess, sys

out=Path('art/table')
out.mkdir(exist_ok=True,parents=True)
p=runpy.run_path('build-card-proof.py')
# With a world id, keep the already published boards and cards from other sets.
only=sys.argv[1] if __name__=='__main__' and len(sys.argv)>1 else None
maps,cards={},{}
if only:
    codes=set(json.loads(Path('planets',only+'.json').read_text(encoding='utf8'))['codes'])
    maps,cards=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {boards,faces} from './table-assets.js';console.log(JSON.stringify([boards,faces]))"]))
def canvas(start):
    return start.__globals__['c']
def raster(pdf,name,size):
    subprocess.run(['pdftoppm','-singlefile','-scale-to',str(size),'-png',str(pdf),str(out/name)],check=True)
def from_track(id,w,h,x,y,render,start,page):
    start(tmp/id)
    page(w,h)
    render(False)
    canvas(start).save()
    maps[id]=[w,h,x,y]
    raster(tmp/(id+'.pdf'),id,2200 if id=='rally' else 1800)
with TemporaryDirectory() as folder:
    tmp=Path(folder).resolve()
    runpy.run_path('build-tracks.py')['build'](from_track,only)
    if not only:
        table=runpy.run_path('build-table-kit.py')
        table['start_pdf'](str(tmp/'sprint'))
        table['board'](0,True,False)
        canvas(table['start_pdf']).save()
        maps['sprint']=[328,271,164,135.5]
        raster(tmp/'sprint.pdf','sprint',1400)
    for mini,items in [(True,p['unique']),(False,p['rig'])]:
        if only:
            if mini:continue
            items=[it for it in items if it[0][-2] in codes]
            assert {it[0][-2] for it in items}==codes
        w,h=(44*mm,60*mm) if mini else (62*mm,88*mm)
        name='hand' if mini else 'rig'
        p['start'](str(tmp/name))
        c=canvas(p['start'])
        keys=[]
        for item in items:
            a=item[0]
            code=a[-2] if not mini else 'hand'+str(len(keys))
            if code in keys:continue
            keys.append(code)
            cards[code]=a
            c.setPageSize((w,h));p['face'](item,w,h,mini);c.showPage()
        c.save()
        subprocess.run(['pdftoppm','-scale-to','480' if mini else '620','-png',str(tmp/(name+'.pdf')),str(tmp/name)],check=True)
        digits=max(2,len(str(len(keys))))
        for i,key in enumerate(keys):
            (tmp/f'{name}-{i+1:0{digits}}.png').replace(out/(key+'.png'))
    Path('table-assets.js').write_text('export const boards='+json.dumps(maps)+';\nexport const faces='+json.dumps(cards,indent=1)+';\n','utf8')
