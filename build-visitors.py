"""Print four mixed builds with their own dashboard tracks. Reuse any expansion board and hands."""
import json,subprocess,runpy
from reportlab.lib.utils import simpleSplit
from reportlab.lib.units import mm
from pathlib import Path
from pypdf import PdfReader
d=runpy.run_path('build-table-kit.py')
p=d['p']
fields=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {visitors} from './visitors.js';
import {inspectBuild} from './garage-stats.js';
import {faces} from './table-assets.js';
console.log(JSON.stringify(visitors.map(b=>({...b,...inspectBuild(b),sig:Object.keys(faces).find(k=>k.startsWith('S')&&faces[k][2]===b.signature)}))));
"""]))
cards={a[-2]:(a,b) for a,b in p['rig']}
assert len(set(k for b in fields for k in b['ids']+[b['sig']]))==28
path=Path('output/pdf/Mixed-rigs')
d['start_pdf'](str(path))
d['colors'][1],d['colors'][2]=d['colors'][2],d['colors'][1]
tips=[
 ('Cool 1 at each required gate. Keep heading on a Rub in gears 1–3.',
  'Graft on Bloom, Plated on Cinder, Sync on Nexus. At the first portal, try a Boost. Pay before cooling.'),
 ('Cool 2 at each required gate. Free Up cools 1. Ready armor at a required checkpoint.',
  'Heel-toe on Riviera, Sync on Nexus, Grip on Brine, Spellbound on Wyrm. Save Perfect Line to reach a Rune.'),
 ('Cool 1 at each required gate. Free Up cools 2. Prevent 1 on a head-on or pileup.',
  'Bank on Aerie, Studs on Vesper. If you fire Seeker, use the final positions for the hit check. Portals never extend range.'),
 ('Free Up cools 1. Down and Double Down cool 3. Earn 1 Focus after losing hull and surviving a step.',
  'Try this car on any world. React with Unstoppable or spend Focus on Ash. Only one Focus spend each step.')]
for i,b in enumerate(fields):
    assert b['points']==10 and not b['warnings']
    stack=[cards[k] for k in b['ids']+[b['sig']]]
    for j in range(3):p['row'](stack[3*j:3*j+3],13+90*j)
    col=d['colors'][i]
    d['box'](75,193,126,88,d['ink'])
    d['t'](81,205,str(i+1)+'     '+b['name'].upper(),19,col,'title','left',113)
    d['t'](81,213,'10 PT     /     '+b['tuning'].upper()+'     /     '+b['signature'].upper(),10,d['cream'])
    y=224
    for text in [*tips[i],'Take dashboard '+str(i+1)+' from page '+str(i+5)+'. Use a four-gate course, its board rules, hands and car tokens.']:
        for line in simpleSplit(text,'body',9.5,113*mm):
            d['t'](81,y,line,9.5,d['cream'])
            y+=4.5
        y+=3
    assert y<280
    d['end']('MIXED RIGS    /    '+b['name'].upper())
for i,b in enumerate(fields):
    pilot,frame=b['name'].split(' / ')
    d['rigs'][i],d['pilots'][i]=frame.upper(),pilot.upper()
    d['changes'][i]=tips[i][0]
    d['dashboard'](i,b)
d['start_pdf'].__globals__['c'].save()
r=PdfReader(path.with_suffix('.pdf'),strict=True)
assert len(r.pages)==8
for i,b in enumerate(fields):
    text=r.pages[i].extract_text()
    assert all(k in text for k in b['ids']+[b['sig']])
    assert b['name'].split(' / ')[1].upper() in r.pages[4+i].extract_text()
print('Verified 28 different cards and four dashboards')
