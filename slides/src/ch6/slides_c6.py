"""The slides of the Ch. 6 deck, one list per part. Source: lecture notes, Chapter 6 (pp. 135-161),
notes/src/c6.js. The parts are written in s1.py ... s5.py; gen.py turns PARTS into part*.body.html."""
import importlib
PARTS = []
for i in range(1, 6):                                         # the parts written so far, in order
    try: PARTS.append(getattr(importlib.import_module(f's{i}'), f'P{i}'))
    except ModuleNotFoundError: pass
