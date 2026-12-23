"""3-sayyora tekshiruvchilari"""
import math, re
from fractions import Fraction as Fr
import sympy as sp
from texeval import *
from v_p2 import symx, one, X
V = {}
def v(f): V[f.__name__] = f; return f
Y = sp.Symbol('y')
def money(q): return [Fr(s.replace('\\$', '').replace('_', '')) for s in q.seg if re.fullmatch(r'(\\\$)?-?[\d_.]+', s)]
def pts(q): return [tuple(Fr(c) for c in s.strip('()').split(',')) for s in q.seg if re.fullmatch(r'\(-?[\d.]+, -?[\d.]+\)', s)]
def lin2(a, b, c, d, e, f):  # ax+by=c, dx+ey=f (Kramer)
    D = a * e - b * d; assert D != 0; return (c * e - b * f) / D, (a * f - c * d) / D
def abc(eq):
    """chiziqli tenglama -> a x + b y = c koeffitsientlari"""
    (l, _), (r, _) = split_top(eq, ['=']); L, R = parse(l.strip()), parse(r.strip()); f = lambda x, y: ev(L, {'x': Fr(x), 'y': Fr(y)}) - ev(R, {'x': Fr(x), 'y': Fr(y)})
    c0 = f(0, 0); a, b = f(1, 0) - c0, f(0, 1) - c0; assert f(3, 5) == c0 + 3 * a + 5 * b; return a, b, -c0
def cases(q):
    m = re.fullmatch(r'\\begin\{cases\} (.*) \\\\ (.*) \\end\{cases\}', q.m); return abc(m.group(1)), abc(m.group(2))
for g in 'eq_both eq_paren eq_frac eq_frac2'.split(): V[g] = lambda q: one(q.m)
@v
def eq_special(q):
    (l, _), (r, _) = split_top(q.m, ['=']); d = sp.expand(symx(l) - symx(r))
    return 'Infinitely many solutions' if d == 0 else 'No solution' if not d.has(X) else 'Exactly one solution'
@v
def w_consec(q): k, s = q.n; st = 2 if 'even' in q.en else 1; return (s - st * k * (k - 1) / 2) / k
@v
def w_plans(q):
    a = money(q); b, m1 = a[0], a[1]; c, m2 = (a[2], a[3]) if len(a) == 4 else (0, a[2]); return (c - b) / (m1 - m2)
@v
def w_share(q): a = money(q); return (a[0] - (a[2] if len(a) > 2 else 0)) / (a[1] + 1)
@v
def w_motion(q):
    a = q.n
    if 'toward' in q.en: return a[0] / (a[1] + a[2])
    v1, h, v2 = a; return v1 * h / (v2 - v1)
@v
def lit_num(q): a, b, c = abc(q.m); return sp.Rational(c.numerator, c.denominator) / sp.Rational(b.numerator, b.denominator) - X * sp.Rational((a / b).numerator, (a / b).denominator)
@v
def lit_formula(q):
    var = q.seg[0]; (l, _), (r, _) = split_top(q.m, ['=']); L, R = parse(l.strip()), parse(r.strip()); vs = (names(L) | names(R)) - {var}
    def ok(o):  # variantni formulaga qaytarib qo'yamiz: tenglik turli qiymatlarda bajarilishi shart
        (a, _), (b, _) = split_top(o.strip('~'), ['=']); assert a.strip() == var; B = parse(b.strip())
        for k in range(1, 6):
            e = {v_: Fr(7 * k + 3 * i * i + 2 * i + 11, 1 + i) for i, v_ in enumerate(sorted(vs))}; e[var] = ev(B, e)
            if ev(L, e) != ev(R, e): return False
        return True
    return ok
S2 = {'\\le': '<=', '\\ge': '>=', '<': '<', '>': '>'}; FL = {'<': '>', '>': '<', '<=': '>=', '>=': '<='}
def ineq1(m):
    p = split_top(m, ['\\le', '\\ge', '<', '>']); s = S2[p[0][1]]; L, R = parse(p[0][0].strip()), parse(p[1][0].strip()); f = lambda x: ev(L, {'x': Fr(x)}) - ev(R, {'x': Fr(x)}); k = f(1) - f(0); assert k != 0
    return (s if k > 0 else FL[s]), -f(0) / k
@v
def ineq_read(q): return q.v['ray'][1], q.v['ray'][0]
@v
def ineq_solve(q): return ineq1(q.m)
@v
def ineq_word(q):
    a = money(q)
    if 'budget' in q.en: return max(k for k in range(0, 500) if a[2] * k + a[1] <= a[0])
    return min(k for k in range(0, 500) if a[1] * k >= a[0])
@v
def ineq_double(q):
    p = split_top(q.m, ['\\le', '\\ge', '<', '>']); M = parse(p[1][0].strip()); f = lambda x: ev(M, {'x': Fr(x)}); k = f(1) - f(0); assert k > 0
    assert q.a['sep'].split('x')[0].strip() == p[0][1] and q.a['sep'].split('x')[1].strip() == p[1][1]
    return (Fr(p[0][0].strip()) - f(0)) / k, (Fr(p[2][0].strip()) - f(0)) / k
def absparts(m, seps):
    p = split_top(m, seps); M = parse(p[0][0].strip().strip('|')); f = lambda x: ev(M, {'x': Fr(x)}); c = Fr(p[1][0].strip()); k = f(1) - f(0); return (-c - f(0)) / k, (c - f(0)) / k
@v
def abs_eq(q): return absparts(q.m, ['='])
@v
def abs_ineq(q): s = '\\le' if '\\le' in q.m else '<'; assert q.a['sep'] == f'{s} x {s}'; return absparts(q.m, ['\\le', '<'])
@v
def pt_plot(q): return pts(q)[0]
@v
def pt_read(q): return q.v['pts'][0][:2]
@v
def quadrant(q): x, y = pts(q)[0]; return 'Quadrant ' + {(1, 1): 'I', (0, 1): 'II', (0, 0): 'III', (1, 0): 'IV'}[(int(x > 0), int(y > 0))]
@v
def slope_pts(q): (a, b), (c, d) = pts(q); return (d - b) / (c - a)
@v
def slope_graph(q): (a, b, _), (c, d, _) = q.v['pts']; return Fr(d - b, c - a)
@v
def slope_rate(q): y1, t1, y2, t2 = q.n; return (y2 - y1) / (t2 - t1)
@v
def line_parts(q): a, b, c = abc(q.m); return -a / b, c / b
@v
def line_draw(q): a, b, c = abc(q.m); return -a / b, c / b
def fnval(e, x, **kw): return float(ascii_ev(e, {'x': x, **kw}).evalf())
@v
def line_match(q):
    f = q.v['fn'][0]['e']; b, m = fnval(f, 0), fnval(f, 1) - fnval(f, 0)
    def ok(o): A_, B_, C_ = abc(o.strip('~')); return close(-A_ / B_, m) and close(C_ / B_, b)
    return ok
@v
def intercepts(q): a, b, c = abc(q.m); return c / a, c / b
def R(f): f = Fr(f); return sp.Rational(f.numerator, f.denominator)
@v
def line_from(q): m = ev(parse(q.seg[0])); x, y = pts(q)[0]; return R(m) * X + R(y - m * x)
@v
def line_two(q): (a, b), (c, d) = pts(q); m = (d - b) / (c - a); return R(m) * X + R(b - m * a)
@v
def line_hv(q): x, y = pts(q)[0]; return f'~x = {x}~' if 'vertical' in q.en else f'~y = {y}~'
@v
def perp_slope(q): a, b, c = abc(q.m); m = -a / b; return -1 / m if 'perpendicular' in q.en else m
@v
def par_line(q):
    a, b, c = abc([s for s in q.seg if '=' in s][0]); m = -a / b; m = -1 / m if 'perpendicular' in q.en else m; x, y = pts(q)[0]; return R(m) * X + R(y - m * x)
@v
def sys_sub(q): (a, b, c), (d, e, f) = cases(q); return lin2(a, b, c, d, e, f)
V['sys_elim'] = sys_sub
@v
def sys_graph(q):
    f, g = [x['e'] for x in q.v['fn']]; F_ = lambda e, x: Fr(int(ascii_ev(e, {'x': x}))); b1, m1 = F_(f, 0), F_(f, 1) - F_(f, 0); b2, m2 = F_(g, 0), F_(g, 1) - F_(g, 0); x = (b2 - b1) / (m1 - m2); return x, m1 * x + b1
@v
def sys_count(q):
    (a, b, c), (d, e, f) = cases(q)
    if a * e - b * d != 0: return 'Exactly one solution'
    return 'Infinitely many solutions' if a * f == c * d and b * f == c * e else 'No solution'
@v
def sys_word(q): a = money(q); return lin2(1, 1, a[0], a[1], a[2], a[3])
@v
def ineq2_test(q):
    p = split_top(q.m, ['\\le', '\\ge', '<', '>']); s = S2[p[0][1]]; M = parse(p[1][0].strip())
    def ok(o): x, y = [Fr(t) for t in o.strip('~()').split(',')]; r = ev(M, {'x': x}); return {'<': y < r, '>': y > r, '<=': y <= r, '>=': y >= r}[s]
    return ok
@v
def ineq2_match(q):
    f = q.v['fn'][0]; s = ('<' if f['fill'] < 0 else '>') + ('' if f['dash'] else '='); b = Fr(str(ascii_ev(f['e'], {'x': 0}))); m = Fr(str(ascii_ev(f['e'], {'x': 1}))) - b
    def ok(o): p = split_top(o.strip('~'), ['\\le', '\\ge', '<', '>']); M = parse(p[1][0].strip()); return S2[p[0][1]] == s and ev(M, {'x': Fr(0)}) == b and ev(M, {'x': Fr(1)}) - ev(M, {'x': Fr(0)}) == m
    return ok
