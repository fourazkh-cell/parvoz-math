"""4-sayyora tekshiruvchilari"""
import math, re
from fractions import Fraction as Fr
import sympy as sp
from texeval import *
from v_p2 import one
from v_p3 import pts
V = {}
def v(f): V[f.__name__] = f; return f
PI = math.pi
def N(q): return [Fr(s.replace('^\\circ', '').replace('_', '')) for s in q.seg if re.fullmatch(r'-?[\d_.]+(\^\\circ)?', s)]
def sq(n): r = math.isqrt(int(n)); return r if r * r == n else math.sqrt(n)
def E(q): return [s.replace('^\\circ', '') for s in q.seg if 'x' in s and '(' in s]
@v
def ang_type(q): d = q.v['d']; assert not N(q) or N(q)[0] == d; return 'Acute' if d < 90 else 'Right' if d == 90 else 'Obtuse'
@v
def ang_pair(q):
    if q.lv == 3: a, b = E(q); return one(f'{a} + {b} = 180')
    n = N(q)
    if 'complementary' in q.en: return 90 - n[1]
    return n[0] if 'vertical' in q.en else 180 - n[0]
@v
def ang_par(q):
    eq = 'same-side' not in q.en
    if q.lv == 3: a, b = E(q); return one(f'{a} = {b}' if eq else f'{a} + {b} = 180')
    return N(q)[0] if eq else 180 - N(q)[0]
@v
def tri_sum(q):
    if q.lv == 3: a, b = E(q); return one(f'x + {a} + {b} = 180')
    n = N(q)
    if 'top angle of' in q.en: return (180 - n[0]) / 2
    return 180 - 2 * n[0] if 'isosceles' in q.en else 180 - n[0] - n[1]
@v
def tri_valid(q): return lambda o: (lambda s: s[0] + s[1] > s[2])(sorted(int(x) for x in re.findall(r'\d+', o)))
@v
def rect_pa(q):
    a, b = N(q)
    if q.lv == 3: return (a / 2 - b) * b
    return 2 * (a + b) if 'perimeter' in q.en else a * b
@v
def area_tri(q): a, b = N(q); return 2 * a / b if q.lv == 3 else a * b / 2
@v
def area_quad(q): n = N(q); return n[0] * n[1] if len(n) == 2 else (n[0] + n[1]) / 2 * n[2]
@v
def area_L(q):
    w, h, W, H = N(q); return 2 * (W + H) if 'perimeter' in q.en else W * H - w * h
@v
def circ(q): r = float(N(q)[0]) / (2 if 'diameter' in q.en else 1); return PI * r * r if 'area' in q.en else 2 * PI * r
@v
def circ_num(q): r = N(q)[0]; return Fr('3.14') * r * r if 'area' in q.en else 2 * Fr('3.14') * r
@v
def circ_back(q): k = Fr(re.search(r'~(\d+)\\pi~', q.en).group(1)); return sq(k) if 'area' in q.en else k / 2
@v
def vol_box(q):
    if q.lv == 3: V_, a, b = N(q); return V_ / a / b
    a, b, c = map(int, re.findall(r'\d+', q.seg[0])); return 2 * (a * b + b * c + c * a) if 'surface' in q.en else a * b * c
@v
def vol_round(q):
    n = [float(x) for x in N(q)]; r = n[0]
    return PI * r * r * n[1] if 'cylinder' in q.en else PI * r * r * n[1] / 3 if 'cone' in q.en else 4 * PI * r ** 3 / 3
@v
def sim_side(q): a, b, a2, c, b2 = N(q); assert a == a2 and b == b2; return b * c / a
@v
def sim_word(q):
    n = N(q)
    return n[1] * n[2] if 'map' in q.en else n[0] * n[2] / n[1]
@v
def sim_area(q): k, a = N(q); return a * k ** (3 if 'volume' in q.en else 2)
@v
def pyth_hyp(q): a, b = N(q); return sq(a * a + b * b)
@v
def pyth_leg(q): c, a = N(q); return sq(c * c - a * a)
@v
def pyth_word(q): a, b = N(q); return sq(a * a - b * b) if 'ladder' in q.en else sq(a * a + b * b)
@v
def dist_pts(q): (a, b), (c, d) = pts(q); return sq((a - c) ** 2 + (b - d) ** 2)
@v
def midpoint(q):
    (a, b), (c, d) = pts(q); return (2 * c - a, 2 * d - b) if 'other end' in q.en else ((a + c) / 2, (b + d) / 2)
