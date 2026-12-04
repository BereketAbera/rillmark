#!/usr/bin/env python3
"""Validate SVG structure, then render proof PNGs and a vector PDF with Inkscape."""
import argparse
import json
import shutil
import subprocess
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--inkscape',default=shutil.which('inkscape'));args=parser.parse_args()
if not args.inkscape: raise SystemExit('Install Inkscape or provide --inkscape /path/to/inkscape.')
output=ROOT/'brand'/'exports';output.mkdir(exist_ok=True)
manifest=json.loads((ROOT/'brand/manifest.json').read_text())
illustrations=[f'illustration-{item["name"]}{suffix}.svg' for item in manifest.get('illustrations',[]) for suffix in ['', '-dark']]
editable=ROOT/'public/brand/editable';editable.mkdir(exist_ok=True)
shutil.copyfile(ROOT/'LICENSE',ROOT/'public/brand/illustrations-LICENSE.txt')
for source in sorted((ROOT/'brand'/'svg').glob('*.svg')):
    document=ET.parse(source)
    assert document.getroot().get('viewBox'), source
    for element in document.iter():
        assert element.tag.rsplit('}',1)[-1] not in {'script','image','foreignObject'}, source
        assert not any(key.rsplit('}',1)[-1]=='href' and not value.startswith('#') for key,value in element.attrib.items()), source
    subprocess.run([args.inkscape,str(source),'--export-type=png','--export-width=1200',f'--export-filename={output/source.with_suffix(".png").name}'],check=True,capture_output=True)
    if source.name in illustrations:
        # Keep layered masters for editing; let Inkscape turn web shapes into portable paths.
        web=ROOT/'public/brand'/source.name
        subprocess.run([args.inkscape,str(source),'--export-type=svg','--export-plain-svg',f'--export-filename={web}',
                        '--actions=select-all:all;object-to-path;export-do'],check=True,capture_output=True)
        shutil.copyfile(source,editable/source.name)
        shutil.copyfile(web,ROOT/'apps/workbench/public/brand'/source.name)
for name in ['identity-board','illustration-board']:
    subprocess.run([args.inkscape,str(ROOT/f'brand/svg/{name}.svg'),'--export-type=pdf','--export-text-to-path',f'--export-filename={output/f"{name}.pdf"}'],check=True,capture_output=True)

# Stable, self-contained download: editable geometry plus its license and usage notes.
with zipfile.ZipFile(ROOT/'public/brand/rillmark-illustrations.zip','w',compression=zipfile.ZIP_DEFLATED) as bundle:
    files={name:(ROOT/'brand/svg'/name).read_bytes() for name in illustrations}
    files['LICENSE']=(ROOT/'LICENSE').read_bytes()
    files['README.txt']=b'Rillmark / Collected currents\nOriginal vector illustrations, MIT licensed.\nOpen the SVGs in Inkscape. Named layers separate backgrounds, river lines, paper and details.\nAll scene geometry is editable; no fonts or external images are required.\nLight and dark artwork share the same geometry. Keep their 4:3 aspect ratio.\nUse empty alt text beside an equivalent visible heading; describe standalone artwork.\nhttps://rillmark.vercel.app/#/illustrations\n'
    for name,data in sorted(files.items()):
        info=zipfile.ZipInfo(name,date_time=(2026,12,4,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED
        bundle.writestr(info,data)
print(subprocess.check_output([args.inkscape,'--version'],text=True).strip())
print(f'Validated SVG structure and exported proof files to {output}')
