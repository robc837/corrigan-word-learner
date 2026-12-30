"""Builds tables.js from the two GOV.UK spreadsheets (.ods) and checks them against each other.
Usage: python3 build_tables.py <Tables 1 to 36 .ods> <Additional Tables Jan 2025 .ods>"""
import json, math, os, sys, zipfile
import xml.etree.ElementTree as E
NS = '{urn:oasis:names:tc:opendocument:xmlns:%s:1.0}'
T, X, O = NS % 'table', NS % 'text', NS % 'office'

def load(path):
    out = {}
    for t in E.fromstring(zipfile.ZipFile(path).read('content.xml')).iter(T + 'table'):
        rows = []
        for tr in t.iter(T + 'table-row'):
            c = []
            for td in tr:
                if td.tag not in (T + 'table-cell', T + 'covered-table-cell'): continue
                n, v = int(td.get(T + 'number-columns-repeated', '1')), td.get(O + 'value')
                v = float(v) if v is not None else ' '.join(''.join(p.itertext()) for p in td.iter(X + 'p'))
                c += [v] * (n if n < 300 else 1)
            rows.append(c)
        out[t.get(T + 'name')] = rows
    return out

main, extra = load(sys.argv[1]), load(sys.argv[2])
def half(n):  # {age or term: figure at +0.5%}
    rows = main['Table_%d' % n]
    col = next(r for r in rows if len(r) > 5 and isinstance(r[1], str) and 'Rate of return' in r[1]).index('Rate of return of 0.5%')
    return {int(r[0]): r[col] for r in rows if len(r) > col and isinstance(r[0], float) and isinstance(r[col], float)}

add = {}
for s, name in (('M', 'Males_+0_5%'), ('F', 'Females_+0_5%')):
    rows = extra[name]
    ends = [int(float(v)) for v in next(r for r in rows if r and r[0] == 'Age at date of trial')[1:126]]
    assert ends == list(range(1, 126))
    add[s] = {}
    for r in rows:
        if r and isinstance(r[0], float) and r[0] <= 100:
            x = int(r[0]); m = r[x + 1:126]
            assert all(isinstance(v, float) for v in m) and len(m) == 125 - x, (s, x)
            assert all(b >= a - 1e-9 for a, b in zip(m, m[1:])), (s, x)
            add[s][x] = [round(v, 4) for v in m]
    assert sorted(add[s]) == list(range(101))

# Every life, earnings and pension multiplier in Tables 1 to 34 must agree with the Additional Tables.
n = bad = 0
ages = (50, 55, 60, 65, 68, 70, 75, 80)
at = lambda s, x, y: add[s][x][y - x - 1] if y > x else 0
for i, s in enumerate('MF'):
    for table, f in [(1 + i, lambda x: at(s, x, 125))] + [(3 + 2 * k + i, lambda x, a=a: at(s, x, a)) for k, a in enumerate(ages)] + \
                    [(19 + 2 * k + i, lambda x, a=a: at(s, x, 125) - at(s, x, a)) for k, a in enumerate(ages)]:
        tol = .0051 if table < 19 else .0151
        for x, v in half(table).items():
            if x > 100: continue
            n += 1
            if abs(f(x) - v) > tol: bad += 1; print('differs: Table', table, 'age', x, v, round(f(x), 2))
for k, v in half(35).items(): n += 1; bad += round(1.005 ** -k, 4) != round(v, 4)
for k, v in half(36).items(): n += 1; bad += abs(round((1 - 1.005 ** -k) / math.log(1.005), 2) - v) > .0001
print(n, 'published figures checked,', bad, 'differences'); assert not bad

# Tables A to D, 8th edition (updated August 2022), pages 30 and 31. Columns: employed level 3, 2, 1, then non-employed 3, 2, 1.
CONT = {
'A': '''16-19 - .89 .86 - .87 .83|20-24 .91 .91 .87 .88 .88 .84|25-29 .91 .91 .88 .88 .87 .83|30-34 .90 .90 .88 .87 .86 .82|35-39 .88 .89 .87 .85 .84 .81|40-44 .86 .87 .86 .82 .81 .79|45-49 .83 .85 .85 .77 .77 .75|50-50 .81 .83 .84 .72 .73 .71|51-51 .80 .82 .83 .69 .70 .69|52-52 .78 .81 .83 .67 .67 .67|53-53 .77 .80 .82 .64 .64 .64|54-54 .76 .79 .81 .60 .60 .60''',
'B': '''16-19 - .50 .29 - .47 .25|20-24 .54 .50 .34 .50 .45 .24|25-29 .57 .50 .37 .38 .40 .23|30-34 .57 .46 .35 .39 .32 .22|35-39 .55 .43 .35 .40 .25 .19|40-44 .55 .43 .35 .34 .21 .15|45-49 .53 .44 .36 .27 .17 .11|50-50 .52 .46 .38 .25 .16 .09|51-51 .52 .46 .38 .24 .15 .09|52-52 .52 .46 .39 .23 .13 .08|53-53 .53 .46 .40 .22 .13 .07|54-54 .54 .47 .41 .20 .12 .06''',
'C': '''16-19 - .81 .66 - .78 .63|20-24 .88 .82 .69 .86 .78 .63|25-29 .88 .83 .72 .84 .77 .64|30-34 .88 .84 .75 .82 .77 .65|35-39 .88 .86 .77 .81 .76 .65|40-44 .88 .85 .79 .79 .73 .62|45-49 .87 .84 .80 .73 .65 .53|50-50 .85 .83 .80 .65 .55 .44|51-51 .84 .83 .80 .62 .51 .40|52-52 .83 .83 .80 .57 .46 .36|53-53 .82 .83 .81 .51 .40 .32|54-54 .82 .83 .81 .45 .34 .28''',
'D': '''16-19 - .39 .22 - .34 .18|20-24 .60 .40 .22 .55 .31 .16|25-29 .59 .42 .23 .49 .31 .16|30-34 .59 .42 .27 .44 .31 .15|35-39 .59 .44 .31 .41 .28 .14|40-44 .58 .48 .34 .35 .24 .13|45-49 .58 .51 .40 .26 .19 .11|50-50 .59 .54 .45 .21 .15 .10|51-51 .59 .56 .47 .19 .14 .09|52-52 .60 .58 .50 .18 .12 .08|53-53 .61 .61 .53 .17 .11 .07|54-54 .62 .64 .57 .15 .09 .06'''}
cont = {}
for k, t in CONT.items():
    cont[k] = []
    for row in t.split('|'):
        a, *v = row.split(); lo, hi = map(int, a.split('-')); v = [None if q == '-' else float(q) for q in v]
        assert len(v) == 6; cont[k].append([lo, hi, v[:3], v[3:]])
J = lambda o: json.dumps(o, separators=(',', ':'))
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tables.js'), 'w') as f:
    f.write('// Built by build_tables.py from the Ogden Tables, 8th edition (Government Actuary\'s Department).\n'
            '// Contains public sector information licensed under the Open Government Licence v3.0.\n'
            '// add[sex][age at trial] lists the +0.5% multipliers to age at trial + 1, + 2, ... 125.\nconst OGDEN={add:{\n')
    for s in 'MF': f.write(s + ':{\n' + ',\n'.join('%d:%s' % (x, J(m)) for x, m in add[s].items()) + '},\n')
    f.write('},cont:' + J(cont) + '};\nif(typeof module==="object")module.exports=OGDEN;\n')
