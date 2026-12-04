#!/usr/bin/env python3
"""Build Rillmark's original vector identity. Standard library only; no raster assets.

Every curve, tile and glyph is authored here. SVG layers remain editable in Inkscape.
Run from any directory: python3 scripts/generate-brand.py
"""
from pathlib import Path
from html import escape
import json
import shutil
from brand_illustrations import build_illustrations

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'brand' / 'svg'
OUT.mkdir(parents=True, exist_ok=True)
INK, PAPER, SAGE, MOSS, OCHRE, LINE = '#245f55', '#fffdf7', '#e6eddf', '#8da78b', '#d8a54b', '#bccdb6'
NS = 'xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape"'

def layer(name, body):
    return f'<g inkscape:groupmode="layer" inkscape:label="{escape(name)}" id="{name.lower().replace(" ", "-")}">{body}</g>'

def svg(name, width, height, body, title, description):
    # Use the registered Inkscape namespace, kept in every editable master.
    text = f'''<svg {NS} width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img" aria-labelledby="title desc">
<title id="title">{escape(title)}</title><desc id="desc">{escape(description)}</desc>
{body}
</svg>'''
    (OUT / f'{name}.svg').write_text(text + '\n')
    return text

def rect(x,y,w,h,fill,rx=0,stroke=None,sw=1):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}"' + (f' stroke="{stroke}" stroke-width="{sw}"' if stroke else '') + '/>'

def path(d,fill='none',stroke=None,sw=1,extra=''):
    return f'<path d="{d}" fill="{fill}"' + (f' stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"' if stroke else '') + f' {extra}/>'

# The open upper shoulder reads as a lowercase r. Its descending sweep is a river bend.
# Two offset ribbons create the counterform, so the symbol works in one color at 16px.
MARK = 'M20 80V41C20 23 32 14 50 14H80V30H51C41 30 36 34 36 43V80Z M44 39H57C69 39 79 46 79 58C79 69 70 76 58 80H40C43 72 48 68 56 65C62 63 64 61 64 58C64 55 61 53 56 53H44Z'
def mark(color=INK, x=0, y=0, scale=1):
    return f'<g transform="translate({x} {y}) scale({scale})">{path(MARK,color)}</g>'

# Hand-drawn geometric glyphs, rather than a font or text converted without provenance.
# Their open shoulders and flat terminals repeat the mark's construction.
GLYPHS = {
    'r': (36,'M4 46V19Q4 4 20 4H34 M4 24Q4 13 20 13'),
    'i': (14,'M7 17V46 M7 3V4'),
    'l': (17,'M7 0V37Q7 46 15 46'),
    'm': (62,'M4 46V20Q4 5 17 5Q30 5 30 20V46 M30 20Q30 5 43 5Q56 5 56 20V46'),
    'a': (43,'M36 46V20Q36 5 22 5Q7 5 5 20Q3 36 14 44Q22 50 36 39'),
    'k': (39,'M5 0V46 M33 7L6 31 M19 23L36 46'),
}
def wordmark(color=INK,x=0,y=0,scale=1):
    parts=[]; offset=0
    for char in 'rillmark':
        width,d=GLYPHS[char]
        parts.append(f'<g transform="translate({offset} 0)">{path(d,stroke=color,sw=7)}</g>');offset+=width+6
    return f'<g transform="translate({x} {y}) scale({scale})">{"".join(parts)}</g>'

svg('mark',100,100,layer('Rill symbol',mark()),'Rillmark symbol','Two flowing ribbons form an open r and a river bend.')
svg('mark-reverse',100,100,layer('Rill symbol',mark(PAPER)),'Rillmark reverse symbol','A light version for dark backgrounds.')
svg('logo',470,110,layer('Symbol',mark(INK,0,5))+layer('Drawn wordmark',wordmark(INK,125,32,1.1)),'Rillmark','The Rillmark symbol and a custom drawn lowercase wordmark.')
svg('logo-reverse',470,110,layer('Symbol',mark(PAPER,0,5))+layer('Drawn wordmark',wordmark(PAPER,125,32,1.1)),'Rillmark','The reversed logo, with editable vector glyphs.')
tile=path('M24 0H100V76Q100 100 76 100H24Q0 100 0 76V24Q0 0 24 0Z',INK)
svg('app-icon',100,100,layer('Tile',tile)+layer('Symbol',mark(PAPER,9,9,.82)),'Rillmark icon','The rill symbol on a forest-green tile with one square corner.')

def grid(width,height,step=24):
    return ''.join(f'<circle cx="{x}" cy="{y}" r="1" fill="{LINE}" opacity=".55"/>' for x in range(24,width,step) for y in range(24,height,step))

def flowing_lines(width=900,height=480):
    result=[]
    for i in range(8):
        y=86+i*35
        d=f'M-30 {y} C150 {y-45} 195 {y+105} 350 {y+50} S570 {y-115} 700 {y-30} S850 {y+80} {width+30} {y+35}'
        result.append(path(d,stroke=INK if i in (2,5) else LINE,sw=3 if i in (2,5) else 1.5))
    return ''.join(result)

hero = layer('Paper',rect(0,0,900,480,PAPER,24))+layer('Survey grid',grid(900,480))+layer('Flow',flowing_lines())
hero += layer('Building blocks',f'<g transform="rotate(-6 260 228)">{rect(165,122,190,212,PAPER,15,INK,2)}{rect(189,148,102,8,INK,4)}{rect(189,179,142,58,SAGE,8)}{rect(189,255,85,6,LINE,3)}{rect(189,274,115,6,LINE,3)}{rect(189,300,54,13,INK,5)}</g>' + f'<g transform="rotate(6 616 240)">{rect(506,156,222,168,INK,15)}{mark(PAPER,520,173,.7)}{rect(606,190,85,6,PAPER,3)}{rect(606,211,58,6,MOSS,3)}{rect(530,274,173,5,MOSS,2)}</g>')
hero += layer('Waypoints',f'<circle cx="435" cy="253" r="20" fill="{OCHRE}"/>'+path('M427 253H443 M435 245V261',stroke=PAPER,sw=2)+f'<circle cx="766" cy="93" r="6" fill="{INK}"/>')
svg('flow-landscape',900,480,hero,'Ideas finding their form','Flowing survey lines connect two interface cards and a shared waypoint.')

def scene(kind):
    base=layer('Ground',rect(0,0,360,280,SAGE,24))+layer('Survey grid',grid(360,280,20))
    if kind=='canvas':
        detail=f'<g transform="rotate(-7 180 140)">{rect(83,55,194,170,PAPER,12,INK,2)}{rect(104,77,67,7,INK,3)}{rect(104,104,64,49,SAGE,6)}{rect(181,104,74,49,SAGE,6)}{rect(104,171,151,5,LINE,2)}{rect(104,187,106,5,LINE,2)}{rect(214,205,40,7,INK,3)}</g>'
        detail+=path('M42 213C66 208 52 174 78 163 M278 94C310 97 286 57 321 56',stroke=INK,sw=2)+f'<circle cx="312" cy="215" r="11" fill="{OCHRE}"/>'
    elif kind=='sources':
        detail=rect(75,67,177,157,MOSS,10)+f'<g transform="rotate(-8 164 136)">{rect(70,51,177,157,PAPER,10,INK,2)}{rect(92,77,90,6,INK,3)}{rect(92,104,131,4,LINE,2)}{rect(92,119,112,4,LINE,2)}{rect(92,134,131,4,LINE,2)}{rect(92,162,93,21,SAGE,4)}</g>'
        detail+=f'<circle cx="253" cy="177" r="38" fill="{PAPER}" stroke="{INK}" stroke-width="5"/>'+path('M281 205L312 236',stroke=INK,sw=8)+path('M239 177L249 187L267 166',stroke=INK,sw=4)
    else:
        detail=path('M61 138H125C155 138 142 78 176 78H254 M125 138C155 138 142 202 176 202H254',stroke=INK,sw=3)
        for x,y,c in [(64,138,INK),(182,78,PAPER),(258,78,OCHRE),(182,202,PAPER),(258,202,INK)]:
            detail+=rect(x-22,y-22,44,44,c,10,INK,2)
        detail+=path('M171 79L179 87L193 70 M247 203L255 211L269 194',stroke=INK if kind=='tools' else PAPER,sw=3)
        detail+=path('M247 203L255 211L269 194',stroke=PAPER,sw=3)
    return base+layer('Illustration',detail)

for kind,title,description in [('canvas','A screen taking shape','A blank canvas becomes a pair of considered interface blocks.'),('sources','A reference worth opening','Layered source pages and a magnifier with a check mark.'),('tools','A useful chain of actions','A branching line connects bounded tool steps and completed actions.')]:
    svg(f'illustration-{kind}',360,280,scene(kind),title,description)

svg('flow-pattern',900,480,layer('Flow',flowing_lines()),'Rillmark flow pattern','Eight flowing contour lines for decorative use.')

illustrations = build_illustrations(svg, layer, rect, path, mark)

# One contact sheet makes size, contrast and family consistency easy to review.
board=rect(0,0,1200,1000,PAPER)+rect(640,45,510,200,INK,24)
board+=mark(INK,50,68,1.2)+wordmark(INK,205,105,1.15)+mark(PAPER,660,85,1)+wordmark(PAPER,780,120,1)
board+=f'<g transform="translate(50 300) scale(.85)">{hero}</g>'
for index,kind in enumerate(['canvas','sources','tools']): board+=f'<g transform="translate({50+index*385} 715) scale(.95)">{scene(kind)}</g>'
for index,size in enumerate([16,24,32,48]): board+=mark(INK,900+index*58,335,size/100)
svg('identity-board',1200,1000,layer('Identity overview',board),'Rillmark vector identity','Logo variants, small-size checks, flowing landscapes, and three interface illustrations.')

assets=[p.name for p in OUT.glob('*.svg')]
for destination in [ROOT/'public'/'brand',ROOT/'apps'/'workbench'/'public'/'brand']:
    destination.mkdir(parents=True,exist_ok=True)
    for name in assets:
        if not name.endswith('-board.svg'): shutil.copyfile(OUT/name,destination/name)
shutil.copyfile(OUT/'app-icon.svg',ROOT/'public'/'favicon.svg')
shutil.copyfile(OUT/'app-icon.svg',ROOT/'apps'/'workbench'/'public'/'favicon.svg')
(ROOT/'brand'/'manifest.json').write_text(json.dumps({'name':'Rillmark — a considered flow','generator':'scripts/generate-brand.py','palette':{'ink':INK,'paper':PAPER,'sage':SAGE,'moss':MOSS,'ochre':OCHRE},'assets':sorted(assets),'illustrations':illustrations},indent=2)+'\n')
print(f'Generated {len(assets)} original SVG masters and synchronized app assets.')
