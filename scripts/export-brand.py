#!/usr/bin/env python3
"""Validate SVG structure, then render proof PNGs and a vector PDF with Inkscape."""
import argparse
import shutil
import subprocess
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--inkscape',default=shutil.which('inkscape'));args=parser.parse_args()
if not args.inkscape: raise SystemExit('Install Inkscape or provide --inkscape /path/to/inkscape.')
output=ROOT/'brand'/'exports';output.mkdir(exist_ok=True)
for source in sorted((ROOT/'brand'/'svg').glob('*.svg')):
    document=ET.parse(source)
    assert document.getroot().get('viewBox'), source
    for element in document.iter():
        assert element.tag.rsplit('}',1)[-1] not in {'script','image','foreignObject'}, source
        assert not any(key.rsplit('}',1)[-1]=='href' and not value.startswith('#') for key,value in element.attrib.items()), source
    subprocess.run([args.inkscape,str(source),'--export-type=png','--export-width=1200',f'--export-filename={output/source.with_suffix(".png").name}'],check=True,capture_output=True)
subprocess.run([args.inkscape,str(ROOT/'brand/svg/identity-board.svg'),'--export-type=pdf',f'--export-filename={output/"identity-board.pdf"}'],check=True,capture_output=True)
print(subprocess.check_output([args.inkscape,'--version'],text=True).strip())
print(f'Validated SVG structure and exported proof files to {output}')
