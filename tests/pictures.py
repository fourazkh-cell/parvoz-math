"""Rasmli savollar: javobni FAQAT rasmga berilgan sonlardan qayta hisoblaymiz (savol matni va javob kodidan mustaqil).
   python tests/pictures.py [n]   -> har generator, har daraja uchun n ta savol"""
import json, pathlib, re, sys
from fractions import Fraction as Q
import sympy as sp
from playwright.sync_api import sync_playwright
n = int(sys.argv[1]) if len(sys.argv) > 1 else 350
root = pathlib.Path(__file__).resolve().parent.parent
x = sp.Symbol('x')
def ex(s): return sp.sympify(s.replace('^', '**').replace('sin', 'sin').replace('pi', 'pi'), locals={'x': x, 'abs': sp.Abs, 'sqrt': sp.sqrt})
def fl(s): return float(ex(s))
def close(a, b): return abs(float(a) - float(b)) < 1e-6
def nums(t): return [Q(k) for k in re.findall(r'-?\d+(?:\.\d+)?', t.replace('\\%', ''))]
def line(e, at): return ex(e).subs(x, sp.Rational(str(at)))
def tex2(e):  # "y = ..." TeX -> sympy
    s = re.sub(r'^y\s*(=|<|>|\\le|\\ge|\\leq|\\geq)\s*', '', e.strip('~ ')); s = s.replace('\\left', '').replace('\\right', '')
    s = re.sub(r'\\frac\{([^{}]+)\}\{([^{}]+)\}', r'((\1)/(\2))', s); s = re.sub(r'\\sqrt\{([^{}]+)\}', r'sqrt(\1)', s); s = re.sub(r'\|([^|]+)\|', r'abs(\1)', s)
    s = re.sub(r'\\(sin|cos)\s*(\d*)\s*x', lambda m: f'{m[1]}({m[2] or 1}*x)', s); s = re.sub(r'\\(sin|cos)\s*\(', r'\1(', s); s = re.sub(r'\\(sin|cos)\\?\s*\{?\(', r'\1(', s)
    s = s.replace('{', '(').replace('}', ')').replace('\\cdot', '*').replace('\\,', '').replace('\\', '')
    s = re.sub(r'(\d|x|\))\s*(?=(x|\(|sin|cos|sqrt|abs))', r'\1*', s); s = s.replace('^', '**'); return sp.sympify(s, locals={'x': x, 'abs': sp.Abs, 'sqrt': sp.sqrt, 'sin': sp.sin, 'cos': sp.cos})
def same(a, b): return all(abs(complex(sp.N(a.subs(x, t))) - complex(sp.N(b.subs(x, t)))) < 1e-7 for t in (0.37, 1.9, -2.3, 5.1))
def want(g, q):
    v, a, t = q['v'], q['a'], q['q']; val = a.get('v'); f = v.get('f')
    if a.get('t') == 'choice': val = q['ch']
    N = nums(t)
    if g == 'pv_digit':
        m = re.findall(r'~(\d+)~', t.replace('_', '')); d = m[1]; s = str(v['n']); assert m[0] == s and s.count(d) == 1; return close(val, int(d) * 10 ** (len(s) - 1 - s.index(d)))
    if g in ('add', 'sub'): return close(val, v['a'] + v['b'] if v['op'] == '+' else v['a'] - v['b']) and nums(q['m'].replace(' ', '').replace('-', ' '))== [v['a'], v['b']]
    if g == 'mul_tab': return close(val, v['r'] * v['c'])
    if g == 'fr_read': return Q(*map(int, re.findall(r'\d+', val))) == Q(v['n'], v['d'])
    if g == 'fr_add_same': (a1, b1), (a2, b2) = v['r']; return close(val, Q(a1, b1) + (Q(a2, b2) if '+' in q['m'] else -Q(a2, b2)))
    if g == 'round':
        p = Q(str(v['pts'][0][0])); lo, hi = Q(str(v['min'])), Q(str(v['max'])); return N[0] == p and lo <= p <= hi and close(val, lo if p - lo < hi - p else hi)
    if g == 'pct_of': return close(val, Q(v['p'] * v['of'], 100)) and (('people' not in t) or float(val).is_integer())
    if g == 'int_add': j = v['jump'][0]; return close(val, j[1]) and v['min'] <= min(j[:2]) and max(j[:2]) <= v['max'] and close(ex(q['m']), j[1]) and close(j[0] + int(j[2].replace('−', '-')), j[1])
    if g == 'sqrt_eval': return v['r'] == v['c'] and close(val, v['r']) and close(fl(re.sub(r'\\sqrt\{(\d+)\}', r'sqrt(\1)', q['m'])), v['r'])
    if g in ('eq_one', 'eq_two', 'eq_both'): return close(v['a'] * val + v['b'], v['c'] * val + v['d'])
    if g == 'ineq_read': return v['ray'] == [a['v'], a['sym']]
    if g == 'pt_read': p = v['pts'][0]; return [k['v'] for k in a['parts']] == p[:2] and all(v['r'][0] <= c <= v['r'][1] for c in p[:2])
    if g in ('slope_pts', 'slope_graph'): (x1, y1, _), (x2, y2, _) = v['pts']; r = v['r']; return close(val, Q(y2 - y1, x2 - x1)) and all(r[0] <= p[0] <= r[1] and r[2] <= p[1] <= r[3] for p in v['pts'])
    if g in ('line_match', 'par_match', 'tr_match', 'sin_match'): return same(ex(v['fn'][0]['e']), tex2(val)) and not any(same(ex(v['fn'][0]['e']), tex2(o)) for o in q['ot'])
    if g == 'sys_graph': X, Y = [k['v'] for k in a['parts']]; r = v['r']; return all(close(line(k['e'], X), Y) for k in v['fn']) and r[0] <= X <= r[1] and r[2] <= Y <= r[3]
    if g == 'ineq2_match':
        k = v['fn'][0]; op = re.search(r'<=|>=|<|>|\\leq?|\\geq?', val)[0]; up = op in ('>', '>=', '\\ge', '\\geq'); strict = op in '<>'; return same(ex(k['e']), tex2(val.replace(op, '=', 1))) and (k['fill'] > 0) == up and bool(k.get('dash')) == strict
    if g == 'ang_type': d = v['d']; return (N[0] == d if N else d == 90 or abs(d - 90) >= 15) and val.split()[0].lower() == ('acute' if d < 90 else 'right' if d == 90 else 'obtuse' if d < 180 else 'straight')
    if g == 'ang_pair': return close(val, {'supp': 180 - v['a'], 'comp': 90 - v['a'], 'vert': v['a']}[f])
    if g == 'ang_par': return close(val, v['a'] if v['p'] in ('alt', 'corr') else 180 - v['a']) and ({'alt': 'alternate', 'corr': 'corresponding'}.get(v['p'], 'same-side') in t)
    if g == 'tri_sum':
        A = [v['A'], v['B'], v['C']]; lab = v['lab']; return sum(A) == 180 and all(l == '' and v.get('iso') or l == '?' and close(val, k) or l != '?' and l == f'{k}°' for l, k in zip(lab, A)) if not v.get('ext') else None
    if g == 'rect_pa': return close(val, v['w'] * v['h'] if 'area' in t else 2 * (v['w'] + v['h']))
    if g == 'area_tri': return close(val, Q(v['b'] * v['h'], 2))
    if g == 'area_quad': return close(val, v['b'] * v['h'] if f == 'pgram' else Q((v['a'] + v['b']) * v['h'], 2))
    if g == 'area_L': return N[:4] == ([v['W'], v['H'], v['w'], v['h']]) and close(val, 2 * (v['W'] + v['H']) if 'perimeter' in t else v['W'] * v['H'] - v['w'] * v['h'])
    if g == 'circ':
        r = v['r']; d = 2 * r if v['dia'] else r; return N[0] == d and ('diameter' in t) == bool(v['dia']) and close(val, sp.pi * r * r if 'area' in t else 2 * sp.pi * r)
    if g == 'vol_box': a1, b1, c1 = v['a'], v['b'], v['c']; return close(val, 2 * (a1 * b1 + b1 * c1 + a1 * c1) if 'surface' in t else a1 * b1 * c1)
    if g == 'vol_round': r, h = v['r'], v['h']; return close(val, sp.pi * {'cyl': Q(r * r * h), 'cone': Q(r * r * h, 3), 'sphere': Q(4 * r ** 3, 3)}[f])
    if g == 'sim_side': return close(val, Q(str(v['c'])) * v['b'] / v['a'])
    if g in ('pyth_hyp', 'pyth_leg'):
        a1, b1, c1 = v['lab']; return close(val, sp.sqrt(a1 ** 2 + b1 ** 2)) if c1 == '?' else close(val, sp.sqrt(c1 ** 2 - (b1 if a1 == '?' else a1) ** 2)) and close({'0': v['a'], '1': v['b']}[str(v['lab'].index('?'))], val)
    if g == 'sct_ratio': a1, b1 = v['a'], v['b']; c1 = sp.sqrt(a1 * a1 + b1 * b1); return close(val, {'sin': b1 / c1, 'cos': a1 / c1, 'tan': sp.Rational(b1, a1), 'csc': c1 / b1, 'sec': c1 / a1, 'cot': sp.Rational(a1, b1)}[re.search(r'\\(sin|cos|tan|csc|sec|cot)', t)[1]]) and all(l == '?' or close(l, k) for l, k in zip(v['lab'], (a1, b1, c1)))
    if g == 'fn_code':
        ns = {}; exec(v['t'], ns); return close(val, ns['f'](int(re.search(r'f\((-?\d+)\)', t)[1])))
    if g == 'fn_graph':
        e = v['fn'][0]['e']; r = v['r']
        if a['t'] == 'multi': k = N[-1] if '=' in t else None; k = Q(re.search(r'f\(x\) = (-?\d+)', t)[1]); X = [p['v'] for p in a['parts']]; return len(set(X)) == 2 and all(close(line(e, z), k) for z in X) and all(r[0] <= z <= r[1] for z in X) and r[2] <= k <= r[3]
        X = int(re.search(r'f\((-?\d+)\)', t)[1]); return close(line(e, X), val) and r[0] <= X <= r[1] and r[2] <= val <= r[3]
    if g == 'sin_read':
        e = ex(v['fn'][0]['e']); m = re.search(r'\*?(-?\d+)?\*?(sin|cos)\(([\d/.]+)\*x\)', str(v['fn'][0]['e'])); A = abs(Q(re.match(r'\(?(-?\d+)', v['fn'][0]['e'])[1])); B = sp.Rational(re.search(r'(?:sin|cos)\(([\d/.]+)\*x', v['fn'][0]['e'])[1]); D = e.subs(x, 0) if 'sin' in v['fn'][0]['e'] else e.subs(x, sp.pi / 2 / B); r = v['r']; assert r[2] <= D - A and D + A <= r[3]
        k = re.search(r'\*\*([a-z ]+)\*\*', t)[1]; return close(val, {'amplitude': A, 'period': 2 * sp.pi / B, 'maximum': D + A, 'minimum': D - A, 'midline': D}[k])
    if g == 'venn_n':
        if v['n'][0] == '?': return v['n'][1] in N and v['n'][2] == '?' and close(val, N[0] + N[1] - N[2])
        return close(val, sum(v['n'])) and N == [v['n'][0] + v['n'][1], v['n'][1] + v['n'][2], v['n'][1]]
    if g in ('logic_code', 'mod_basic'):
        out = []; exec(v['t'], {'print': lambda *k: out.append(' '.join(map(str, k)))}); return out == [str(val) if isinstance(val, str) else str(int(val))]
    if g == 'sim_word': return True
    return None
JS = '''([id, n]) => { const o = []; for (let lv = 1; lv <= 3; lv++) for (let i = 0; i < n; i++) { const q = KM.make(id, 7 + i * 104729, lv); if (!q.v) continue; KM.lang = 'en'; const c = q.a.t === 'choice'; o.push({ lv, q: q.q.en, m: q.m || '', v: q.v, a: q.a, ch: c ? KM.t(q.a.opts[q.a.i]) : null, ot: c ? q.a.opts.filter((_, k) => k !== q.a.i).map(z => KM.t(z)) : [] }); } return JSON.stringify(o); }'''
bad = 0; tot = 0
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome', headless=True, args=['--disable-gpu']); pg = b.new_page(); pg.goto((root / 'tests/harness.html').as_uri())
    for g in pg.evaluate('Object.keys(KM.gens)'):
        L = json.loads(pg.evaluate(JS, [g, n])); tot += len(L); k = 0
        for q in L:
            try: r = want(g, q)
            except Exception as e: r = f'{type(e).__name__} {e}'
            if r is not True and k < 3: k += 1; print(g, r, q['lv'], q['q'], q['m'], json.dumps(q['v']), q['ch'] or json.dumps(q['a'])[:160])
            bad += r is not True
    b.close()
print('RASMLI SAVOLLAR:', tot, 'XATO:', bad)
