#!/usr/bin/env python3
"""Builds milankovitch-data.js (the numbers part) from the saved source files in _sources/.
Run: python3 tools/build-data.py   (fills the /*@GEN*/ block inside milankovitch-data.js)"""
import json, math, csv, os
D = os.path.join(os.path.dirname(__file__), '..', '_sources')
T0, T1 = -1000, 250  # kyr, relative to J2000 (La2004 convention)
def la(fn):
    out = {}
    for line in open(os.path.join(D, fn)):
        p = line.replace('D', 'E').split()
        if len(p) == 4:
            t = round(float(p[0])); out[t] = (float(p[1]), float(p[2]), float(p[3]))
    return out
past, fut = la('INSOLN.LA2004.BTL.100.ASC'), la('INSOLP.LA2004.BTL.ASC')
E_, EPS, W = [], [], []
prev = None
for t in range(T0, T1 + 1):
    e, eps, w = (fut if t >= 0 else past)[t]
    wd = math.degrees(w)
    if prev is not None:  # unwrap so it climbs smoothly (it goes up ~ one turn per ~21 kyr)
        while wd - prev > 180: wd -= 360
        while wd - prev < -180: wd += 360
    prev = wd
    E_.append(round(e, 6)); EPS.append(round(math.degrees(eps), 5)); W.append(round(wd, 3))
# LR04 benthic d18O stack, 0..1000 ka (ka = thousands of years before 1950), interpolated to whole kyr
lr = [tuple(map(float, l.split()[:2])) for l in open(os.path.join(D, 'LR04_dO18_benthic_stack.dat')) if l.strip() and not l.startswith('%')]
def interp(xs, ys, x):
    for i in range(len(xs) - 1):
        if xs[i] <= x <= xs[i + 1]:
            f = (x - xs[i]) / (xs[i + 1] - xs[i]) if xs[i + 1] > xs[i] else 0; return ys[i] + f * (ys[i + 1] - ys[i])
    return None
lx, ly = [a for a, b in lr], [b for a, b in lr]
LR = [round(interp(lx, ly, k), 3) for k in range(0, 1001)]
# EPICA Dome C CO2 (Luthi et al. 2008), age yr BP -> ka
co = []
for l in open(os.path.join(D, 'EPICA_CO2.dat'), encoding='latin-1'):
    if l.startswith('%') or not l.strip(): continue
    p = l.split()
    try: co.append((float(p[0]) / 1000, float(p[1])))
    except Exception: pass
co.sort(); cx, cy = [a for a, b in co], [b for a, b in co]
CO2 = [round(interp(cx, cy, k), 1) if interp(cx, cy, k) is not None else None for k in range(0, 801)]
# Stars (SIMBAD, J2000 / ICRS, proper motion mas/yr, V mag)
NAMES = {'* alf UMi': 'Polaris', '* alf Lyr': 'Vega', '* alf Dra': 'Thuban', '* alf Cyg': 'Deneb', '* alf Cep': 'Alderamin', '* gam Cep': 'Errai',
         '* bet UMi': 'Kochab', '* gam UMi': 'Pherkad', '* del Cyg': 'δ Cygni', '* iot Her': 'ι Herculis', '* gam Dra': 'Eltanin', '* bet Cep': 'Alfirk',
         '* alf UMa': 'Dubhe', '* eta UMa': 'Alkaid', '* eps UMa': 'Alioth', '* alf Cas': 'Schedar', '* gam Cyg': 'Sadr', '* eta Dra': 'Athebyne',
         '* bet Dra': 'Rastaban', '* iot Dra': 'Edasich', '* tau Her': 'τ Herculis', '* zet Dra': 'Aldhibah', '* kap Dra': 'κ Draconis', '* eps Cyg': 'Aljanah'}
VFIX = {'* gam Cep': 3.21, '* zet UMa': 2.23}  # SIMBAD row had no V flux; standard V mags (Hipparcos-era catalogues)
ST = []
for r in csv.DictReader(open(os.path.join(D, 'simbad-stars.csv'))):
    if not r['pmra']: continue
    v = float(r['flux']) if r['flux'] else VFIX.get(r['main_id'])
    if v is None: continue
    ST.append([NAMES.get(r['main_id'], ''), r['main_id'].replace('* ', ''), round(float(r['ra']), 5), round(float(r['dec']), 5), float(r['pmra']), float(r['pmdec']), v])
gen = {'T0': T0, 'T1': T1, 'e': E_, 'eps': EPS, 'w': W, 'lr04': LR, 'co2': CO2, 'stars': ST}
F = os.path.join(os.path.dirname(__file__), '..', 'milankovitch-data.js')
src = open(F, encoding='utf-8').read()
a, b = src.index('/*@GEN*/') + len('/*@GEN*/'), src.index('/*@END*/')
open(F, 'w', encoding='utf-8').write(src[:a] + json.dumps(gen, separators=(',', ':'), ensure_ascii=False) + src[b:])
print('ok', len(E_), 'rows; stars', len(ST), 'e0', E_[-T0], 'eps0', EPS[-T0], 'w0', W[-T0])
