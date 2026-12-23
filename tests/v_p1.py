"""1-sayyora: javoblarni savol matnidan mustaqil hisoblash"""
import math, re
from fractions import Fraction as Fr
from texeval import *
V = {}
def v(f): V[f.__name__] = f; return f
WORD = {'ones': 1, 'tens': 10, 'hundreds': 100, 'thousands': 1000, 'ten thousands': 10000}
num = lambda s: Fr(s.replace('_', ''))
def m0(q): return ev(parse(q.m))
@v
def pv_digit(q):
    N, d = str(int(q.n[0])), str(int(q.n[1])); assert N.count(d) == 1; return int(d) * 10 ** (len(N) - 1 - N.index(d))
@v
def pv_build(q):
    return sum(int(a) * WORD[b.strip() if b.strip() in WORD else b.strip() + 's'] for a, b in re.findall(r'~(\d)~ ([a-z ]+)', q.en))
for g in 'add sub mul_big div order_ops fr_add_same fr_add mix_add fr_mul fr_div dec_add dec_mul dec_div fr_simplify fr_to_dec dec_to_fr'.split(): V[g] = m0
@v
def addsub_word(q):
    a, b = q.n[0], q.n[1]
    return a + b if 'in total' in q.en else a - b if 'left' in q.en else b - a
@v
def mul_tab(q):
    if '\\square' in q.m: a, c = re.fullmatch(r'(\d+) \\times \\square = (\d+)', q.m).groups(); return Fr(int(c), int(a))
    return m0(q)
@v
def mul_word(q): return q.n[0] * q.n[1]
@v
def div_rem(q): return divmod(int(q.n[0]), int(q.n[1]))
@v
def div_word(q):
    if 'cars' in q.en: return math.ceil(q.n[0] / q.n[1])
    return q.n[1] / q.n[0] if 'friends' in q.en else q.n[0] / q.n[1]
@v
def order_first(q):
    ex = '(' if '(' in q.m else ''
    if ex: inner = q.m[q.m.index('(') + 1:q.m.index(')')]
    else: inner = q.m
    ops = re.findall(r'\\times|\\div|\+|-', inner); hi = [o for o in ops if o[0] == '\\']; f = (hi or ops)[0]
    w = {'\\times': 'Multiplication', '\\div': 'Division', '+': 'Addition', '-': 'Subtraction'}[f]
    return lambda o: o.startswith(w)
@v
def gcf(q): return math.gcd(*map(int, q.n))
@v
def lcm(q): return math.lcm(*map(int, q.n))
@v
def prime_pick(q):
    def pr(o): n = int(o.strip('~')); return n > 1 and all(n % k for k in range(2, n))
    return pr
@v
def fr_shade(q): return ev(parse(q.seg[-1] if q.lv == 3 else q.seg[0]))
@v
def fr_read(q): return Fr(q.v['n'], q.v['d'])
def solve_box(m):
    """□ ni chiziqli tenglamadan topish"""
    (l, _), (r, _) = split_top(m, ['=']); L, R = parse(l.strip()), parse(r.strip())
    f = lambda x: ev(L, {'□': x}) - ev(R, {'□': x})
    try: a, b = f(Fr(1)), f(Fr(2)); x = 1 - a / (b - a); assert f(x) == 0; return x
    except (AssertionError, ZeroDivisionError):
        g = lambda x: 1 / ev(L, {'□': x}) - 1 / ev(R, {'□': x}); a, b = g(Fr(1)), g(Fr(2)); x = 1 - a / (b - a); assert f(x) == 0; return x
@v
def fr_equiv(q): return solve_box(q.m)
@v
def mix_to_imp(q):
    l, r = q.m.split('='); d = int(re.search(r'\{(\d+)\}\s*$', r).group(1)); return ev(parse(l)) * d
@v
def imp_to_mix(q):
    a, b = map(int, re.match(r'\\frac\{(\d+)\}\{(\d+)\}', q.m).groups()); return divmod(a, b)
@v
def fr_of(q):
    N = [Fr(s.replace('\\$', '')) for s in q.seg if 'frac' not in s][0]; f = [ev(parse(s)) for s in q.seg if 'frac' in s][0]; return N * f
@v
def dec_place(q):
    N, d = q.seg[0], q.seg[1]; assert N.count(d) == 1; f = N.split('.')[1]; return Fr(int(d), 10 ** (f.index(d) + 1))
@v
def round(q):
    p = {'whole': 0, 'tenth': 1, 'hundredth': 2}[re.search(r'\*\*(whole|tenth|hundredth)', q.en).group(1)]; return Fr(math.floor(q.n[0] * 10 ** p + Fr(1, 2)), 10 ** p)
@v
def dec_line(q): assert q.v is None; return q.n[0]
@v
def dec_word(q):
    if 'change' in q.en: k, c, b = q.n; return b - k * c
    return q.n[0] * q.n[1]
@v
def pct_convert(q): return m0(q) * (100 if 'as a percent' in q.en else 1)
@v
def pct_of(q):
    p = Fr(re.search(r'([\d.]+)\\%', q.en).group(1)); N = Fr([s for s in q.seg if '%' not in s][0].replace('\\$', '')); return p * N / 100
@v
def pct_what(q): return q.n[0] / q.n[1] * 100
@v
def pct_disc(q):
    N, p = q.n[0], q.n[1]; return N * (100 + p) / 100 if 'went up' in q.en else N * (100 - p) / 100
@v
def pct_change(q): a, b = q.n; assert (b > a) == ('went up' in q.en); return abs(b - a) / a * 100
@v
def pct_tip(q): return q.n[0] * (100 + q.n[1]) / 100
@v
def ratio_simp(q):
    a, b = map(int, q.n) if len(q.n) == 2 else map(int, re.findall(r'\d+', q.en)); g = math.gcd(a, b); return a // g, b // g
@v
def unit_rate(q):
    if 'kg of' in q.en: return q.n[1] / q.n[0]
    return q.n[0] / q.n[1]
@v
def ratio_split(q): T, a, b = q.n; return T * a / (a + b)
@v
def prop_solve(q):
    (l, _), (r, _) = split_top(q.m, ['=']); x = q.a['v']; return solve_box(q.m.replace('x', '\\square'))
@v
def prop_word(q):
    a, b, c = q.n
    if 'printer' in q.en: b, a = q.n[0], q.n[1]
    return b / a * c
@v
def prop_money(q):
    _, rate, x = q.n; return x / rate if 'How many dollars' in q.en else x * rate
