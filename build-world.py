"""Build the A4 print pack for one of the new circuits."""
import json, sys, runpy
from pathlib import Path
s=json.loads(Path('planets',sys.argv[1]+'.json').read_text(encoding='utf8'))
planet,course,art,tips,plays,reminder=(s[k] for k in ['planet','course','extra','tips','plays','reminder'])
rules=[('Grid',f"Take separate starts A–D facing right. Start at full hull, gear 1 and 0 heat. Enter {s['gates']} gates 1–4 in order from outside, then green F. Start with one lap."),*s['rules']]
runpy.run_path('build-expansion-kit.py',init_globals=globals().copy())
