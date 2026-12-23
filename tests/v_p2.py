"""2-sayyora tekshiruvchilari"""
import math, re
from fractions import Fraction as Fr
import sympy as sp
from texeval import *
from v_p1 import m0
V = {}
def v(f): V[f.__name__] = f; return f
X = sp.Symbol('x')
def symx(t):
    e = {'__sym': 1}; a = parse(t)
    for s in names(a): e[s] = sp.Symbol(s)
    r = ev(a, e); return sp.sympify(sp.Rational(r.numerator, r.denominator) if isinstance(r, Fr) else r)
def solve1(m, x=X):
    """tenglamani sympy bilan yechish"""
    (l, _), (r, _) = split_top(m, ['=']); return sp.solve(symx(l) - symx(r), x)
def one(m):
    """chiziqli tenglama: ikki nuqtadan ildiz, uchinchisida chiziqlilik tekshiriladi (aniq kasrlarda)"""
    (l, _), (r, _) = split_top(m, ['=']); L, R = parse(l.strip()), parse(r.strip()); f = lambda x: ev(L, {'x': Fr(x)}) - ev(R, {'x': Fr(x)})
    a, b = f(0), f(1); assert f(7) == a + 7 * (b - a) and a != b, m
    return -a / (b - a)
def simp(q): return sp.expand(symx(q.m))
for g in 'abs_eval int_add int_sub int_chain int_mul int_div int_mixed pow_eval pow_sign pow_order sqrt_eval'.split(): V[g] = m0
for g in 'like_terms distribute minus_paren'.split(): V[g] = simp
for g in 'eq_one eq_two eq_two_frac'.split(): V[g] = lambda q: one(q.m)
@v
def int_line(q): k = Fr(q.seg[0]); return -k if 'opposite' in q.en else k
@v
def int_context(q):
    a = [Fr(s.replace('\\$', '')) for s in q.seg]
    if 'colder' in q.en: return a[0] - a[1]
    if 'lift' in q.en: return a[0] + a[1]
    return a[0] + a[1]
@v
def abs_dist(q): a, b = [Fr(s) for s in q.seg]; return abs(a - b)
@v
def sqrt_between(q): N = int(re.search(r'\{(\d+)\}', q.en).group(1)); k = math.isqrt(N); assert k * k != N; return k, k + 1
@v
def eval_expr(q):
    e = {s.split('=')[0].strip(): Fr(s.split('=')[1].strip()) for s in q.seg}; return ev(parse(q.m), e)
@v
def words_expr(q):
    t = re.search(r'\*\*(.*?)\*\*', q.en).group(1); N = [int(x) for x in re.findall(r'\d+', t)]; x = X
    if t.startswith('the sum'): e = (x + N[0]) / N[1]
    elif 'times the sum' in t: e = N[0] * (x + N[1])
    elif 'subtracted from' in t: e = N[1] - N[0] * x
    elif 'more than a number' in t: e = x + N[0]
    elif 'more than' in t: e = N[1] * x + N[0]
    elif 'less than' in t: e = x - N[0]
    elif 'times a number' in t: e = N[0] * x
    else: e = x / N[0]
    from verify import same, lam
    return lambda o: same(lambda en: ev(parse(o.strip('~')), en), lam(e), ['x'])
@v
def like_pick(q):
    lt = lambda s: re.sub(r'^\d+', '', s); t = lt(q.seg[-1]); return lambda o: lt(o.strip('~')) == t
@v
def eq_one_word(q):
    a = [Fr(s.replace('\\$', '')) for s in q.seg]
    if 'thought' in q.en: return a[1] - a[0]
    return a[1] / a[0] if 'tickets' in q.en else a[0] + a[1]
@v
def eq_two_word(q): b, a, c = [Fr(s.replace('\\$', '')) for s in q.seg]; return (c - b) / a
