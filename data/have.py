#!/usr/bin/env python3
"""Lists the grounds and tours that have a survey, spots, match-day wind or a journey, for site/js/have.js. Run after any of those files is added: python3 data/have.py"""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
kinds = [('SURVEYS', 'surveys', 'json'), ('SPOTS', 'spots', 'json'), ('DAYS', 'days', 'csv'), ('JOURNEYS', 'journeys', 'json')]
out = ['// Which grounds and tours have a file of each kind, so that the page never asks for one that is not there. Written by data/have.py.']
for name, folder, end in kinds:
    ids = sorted(p.stem for p in (ROOT / 'site/data' / folder).glob('*.' + end))
    out.append(f"export const {name} = new Set({json.dumps(ids)});")
    print(name, len(ids))
out.append(f"export const KEY = {str((ROOT / 'site/data/reading-key.json').exists()).lower()};")
(ROOT / 'site/js/have.js').write_text('\n'.join(out) + '\n')
