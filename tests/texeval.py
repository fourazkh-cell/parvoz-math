"""Kichik TeX -> qiymat hisoblagich. Saytdagi JS kodidan mutlaqo mustaqil."""
import math, re
from fractions import Fraction as Fr
import sympy as sp

class TexErr(Exception):
    pass

TOK = re.compile(r"""\s+|\\[;,!:\s]|\\quad|\\qquad|\\left|\\right|(?P<num>\d{1,3}(?:_\d{3})+(?!\d)(?:\.\d+)?|\d+\.\d+|\d+)|(?P<cmd>\\[a-zA-Z]+|\\[%$|{}])|(?P<ch>.)""", re.X)

def toks(s):
    out = []
    for m in TOK.finditer(s):
        if m.lastgroup == 'num': out.append(('n', m.group('num').replace('_', '')))
        elif m.lastgroup == 'cmd': out.append(('c', m.group('cmd')))
        elif m.lastgroup == 'ch': out.append(('h', m.group('ch')))
    return out

FUNCS = {'\\sin': 'sin', '\\cos': 'cos', '\\tan': 'tan', '\\cot': 'cot', '\\sec': 'sec', '\\csc': 'csc', '\\ln': 'ln', '\\log': 'log', '\\arcsin': 'asin', '\\arccos': 'acos', '\\arctan': 'atan'}

class P:
    def __init__(self, s):
        self.t = toks(s); self.i = 0; self.src = s
    def pk(self, k=0): return self.t[self.i + k] if self.i + k < len(self.t) else (None, None)
    def nx(self): x = self.pk(); self.i += 1; return x
    def isc(self, *cs): return self.pk()[1] in cs and self.pk()[0] is not None
    def eat(self, c):
        if self.pk()[1] != c: raise TexErr(f'expected {c} in {self.src}')
        self.i += 1
    def group(self):
        k, v = self.pk()
        if v == '{' and k == 'h':
            self.i += 1; e = self.expr(); self.eat('}'); return e
        if k == 'n' and len(v) > 1:
            self.t[self.i] = ('n', v[1:]); return ('n', v[0])
        return self.atom()
    def expr(self):
        a = self.term()
        while self.isc('+', '-', '\\pm'):
            o = self.nx()[1]
            if o == '\\pm': raise TexErr('pm')
            a = (o, a, self.term())
        return a
    def starts(self):
        k, v = self.pk()
        if k is None: return False
        if k == 'n': return True
        if k == 'c': return v in ('\\frac', '\\tfrac', '\\dfrac', '\\sqrt', '\\pi', '\\lvert', '\\square', '\\boxed', '\\theta', '\\mathtt', '\\alpha', '\\beta') or v in FUNCS
        return v.isalpha() or v == '(' or v == '[' or (v == '|' and not self.bar) or v == '{'
    bar = 0
    def term(self):
        a = self.unary()
        while True:
            if self.isc('\\cdot', '\\times', '*'): self.i += 1; a = ('*', a, self.unary())
            elif self.isc('\\div', '/', ':'): self.i += 1; a = ('/', a, self.unary())
            elif self.starts(): a = ('*', a, self.power())
            else: return a
    def unary(self):
        if self.isc('-'): self.i += 1; return ('neg', self.unary())
        if self.isc('+'): self.i += 1; return self.unary()
        return self.power()
    def power(self):
        a = self.atom()
        while True:
            if self.isc('^'):
                self.i += 1
                if self.isc('\\circ'): self.i += 1; a = ('deg', a); continue
                if self.isc('{') and self.pk(1)[1] == '\\circ' and self.pk(2)[1] == '}': self.i += 3; a = ('deg', a); continue
                a = ('^', a, self.group())
            elif self.isc('\\%'): self.i += 1; a = ('/', a, ('n', '100'))
            elif self.isc('\\circ') : raise TexErr('circ op')
            else: return a
    def atom(self):
        k, v = self.nx()
        if k is None: raise TexErr('end: ' + self.src)
        if k == 'n':
            if self.isc('\\tfrac'):
                self.i += 1; a = self.group(); b = self.group(); return ('+', ('n', v), ('/', a, b))
            return ('n', v)
        if v == '\\$': return self.atom()
        if v in ('\\frac', '\\dfrac', '\\tfrac'): a = self.group(); b = self.group(); return ('/', a, b)
        if v == '\\sqrt':
            n = ('n', '2')
            if self.isc('['): self.i += 1; n = self.expr(); self.eat(']')
            return ('root', self.group(), n)
        if v == '\\pi': return ('pi',)
        if v == '\\square': return ('v', '□')
        if v == '\\theta': return ('v', 'θ')
        if v == '\\alpha': return ('v', 'α')
        if v == '\\beta': return ('v', 'β')
        if v == '\\boxed': return self.group()
        if v in ('(', '['):
            e = self.expr(); self.eat(')' if v == '(' else ']'); return e
        if v == '{': e = self.expr(); self.eat('}'); return e
        if v in ('|', '\\lvert'):
            self.bar += 1; e = self.expr(); self.bar -= 1
            if self.isc('|', '\\rvert'): self.i += 1
            else: raise TexErr('bar')
            return ('abs', e)
        if v in FUNCS:
            f = FUNCS[v]; base = None; pw = None
            if self.isc('_'): self.i += 1; base = self.group()
            if self.isc('^'): self.i += 1; pw = self.group()
            if self.isc('(', '\\lvert', '|') or self.isc('{'): a = self.atom()
            else:
                a = self.power()
                while self.starts() and not (self.pk()[1] in FUNCS) and self.pk()[1] not in ('(', '['): a = ('*', a, self.power())
            node = ('f', f, a, base)
            return ('^', node, pw) if pw else node
        if k == 'h' and v.isalpha():
            if self.isc('_'):
                self.i += 1; sub = self.nx()[1]
                if sub == '{':
                    sub = ''
                    while not self.isc('}'): sub += self.nx()[1]
                    self.i += 1
                return ('v', v + '_' + sub)
            if v in 'fgh' and self.isc('('):
                self.i += 1; a = self.expr(); self.eat(')'); return ('call', v, a)
            return ('v', v)
        raise TexErr(f'tok {v} in {self.src}')

_pc = {}
def parse(s):
    if s in _pc: return _pc[s]
    p = P(s); a = p.expr()
    if p.i < len(p.t): raise TexErr(f'extra {p.pk()[1]} in {s}')
    if len(_pc) > 20000: _pc.clear()
    _pc[s] = a
    return a

def _isq(x):
    r = math.isqrt(x); return r if r * r == x else None

def _pow(a, b):
    if isinstance(a, (Fr, int)) and isinstance(b, (Fr, int)):
        b = Fr(b); a = Fr(a)
        if a == 0 and b < 0: raise TexErr('0^neg')
        if b.denominator == 1 and abs(b) < 400: return a ** int(b)
        if a < 0:
            if b.denominator % 2 == 0: raise TexErr('neg root')
            r = _pow(-a, b); return -r if b.numerator % 2 else r
        if a >= 0:
            n, d = a.numerator, a.denominator; k = b.denominator
            rn, rd_ = round(n ** (1 / k)), round(d ** (1 / k))
            if rn ** k == n and rd_ ** k == d: return Fr(rn, rd_) ** b.numerator
        return float(a) ** float(b)
    if isinstance(a, sp.Basic) or isinstance(b, sp.Basic): return sp.sympify(_s(a)) ** sp.sympify(_s(b))
    if float(a) < 0 and float(b) != int(b): raise TexErr('neg base')
    if float(a) == 0 and float(b) < 0: raise TexErr('0^neg')
    return float(a) ** float(b)

def _s(x): return sp.Rational(x.numerator, x.denominator) if isinstance(x, Fr) else x
def _num(x): return isinstance(x, (Fr, int))

def ev(a, env=None, funcs=None):
    env = env or {}; t = a[0]
    if t == 'n': return Fr(a[1])
    if t == 'pi': return sp.pi if env.get('__sym') else math.pi
    if t == 'v':
        if a[1] in env: return env[a[1]]
        if a[1] == 'e': return sp.E if env.get('__sym') else math.e
        raise TexErr('unbound ' + a[1])
    if t == 'neg': return -ev(a[1], env, funcs)
    if t in '+-*/':
        x, y = ev(a[1], env, funcs), ev(a[2], env, funcs)
        sx, sy = isinstance(x, sp.Basic), isinstance(y, sp.Basic)
        if sx or sy: x, y = _s(x), _s(y)
        elif isinstance(x, float) or isinstance(y, float): x, y = float(x), float(y)
        if t == '+': return x + y
        if t == '-': return x - y
        if t == '*': return x * y
        if y == 0: raise TexErr('div0')
        return x / y
    if t == '^': return _pow(ev(a[1], env, funcs), ev(a[2], env, funcs))
    if t == 'root':
        x, n = ev(a[1], env, funcs), ev(a[2], env, funcs)
        if isinstance(x, sp.Basic): return sp.root(x, int(n))
        if float(x) < 0 and int(n) % 2 == 0: raise TexErr('neg sqrt')
        if isinstance(x, float) and x < 0: return -_pow(-x, Fr(1, int(n)))
        return _pow(x, Fr(1, int(n)))
    if t == 'abs': return abs(ev(a[1], env, funcs))
    if t == 'deg':
        x = ev(a[1], env, funcs); return _s(x) * sp.pi / 180 if isinstance(x, sp.Basic) or env.get('__sym') else (Deg(x))
    if t == 'call':
        if not funcs or a[1] not in funcs: raise TexErr('call ' + a[1])
        return funcs[a[1]](ev(a[2], env, funcs))
    if t == 'f':
        x = ev(a[2], env, funcs); f = a[1]
        if isinstance(x, sp.Basic) or env.get('__sym'):
            x = _s(x)
            if f == 'log': return sp.log(x, _s(ev(a[3], env, funcs)) if a[3] else 10)
            return getattr(sp, 'log' if f == 'ln' else f)(x)
        if f in ('ln', 'log'):
            if float(x) <= 0: raise TexErr('log dom')
            if f == 'ln': return math.log(float(x))
            b = float(ev(a[3], env, funcs)) if a[3] else 10.0
            return math.log(float(x)) / math.log(b)
        v = float(x)
        if f == 'tan' and abs(math.cos(v)) < 1e-12: raise TexErr('tan dom')
        if f in ('cot', 'csc') and abs(math.sin(v)) < 1e-12: raise TexErr('cot dom')
        if f == 'cot': return math.cos(v) / math.sin(v)
        if f == 'sec': return 1 / math.cos(v)
        if f == 'csc': return 1 / math.sin(v)
        return getattr(math, f)(v)
    raise TexErr('node ' + t)

class Deg(float):
    """gradus: qiymati radianda, lekin gradus soni ham eslab qolinadi"""
    def __new__(cls, d):
        o = float.__new__(cls, float(d) * math.pi / 180); o.d = d; return o
    def __add__(s, o): return Deg(s.d + o.d) if isinstance(o, Deg) else float(s) + float(o)
    def __sub__(s, o): return Deg(s.d - o.d) if isinstance(o, Deg) else float(s) - float(o)
    def __neg__(s): return Deg(-s.d)

def close(x, y, tol=1e-9):
    if x is None or y is None: return False
    if isinstance(x, (Fr, int)) and isinstance(y, (Fr, int)): return Fr(x) == Fr(y)
    if isinstance(x, sp.Basic): x = complex(x.evalf()); x = x.real if abs(x.imag) < 1e-9 else float('nan')
    if isinstance(y, sp.Basic): y = complex(y.evalf()); y = y.real if abs(y.imag) < 1e-9 else float('nan')
    x, y = float(x), float(y)
    return abs(x - y) <= tol * max(1, abs(x), abs(y))

def names(a, s=None):
    s = set() if s is None else s
    if isinstance(a, tuple):
        if a[0] == 'v': s.add(a[1])
        for b in a[1:]: names(b, s)
    return s

def split_top(s, seps):
    """TeX satrini 0-darajadagi ajratgichlar bo'yicha bo'lish"""
    out, cur, d, i = [], '', 0, 0
    while i < len(s):
        for sep in seps:
            if d == 0 and s.startswith(sep, i) and not (sep[0] == '\\' and sep[-1].isalpha() and i + len(sep) < len(s) and s[i + len(sep)].isalpha()):
                out.append((cur, sep)); cur = ''; i += len(sep); break
        else:
            c = s[i]
            if c in '{([': d += 1
            elif c in '})]': d -= 1
            cur += c; i += 1
    out.append((cur, None))
    return out

def ascii_ev(src, env=None):
    """a.src (JS ifodasi) ni sympy orqali o'qish"""
    s = src.replace('^', '**')
    s = re.sub(r'\blog(\d+)\(', r'LOG\1(', s)
    loc = {'pi': sp.pi, 'sqrt': sp.sqrt, 'cbrt': sp.cbrt, 'ln': sp.log, 'log': lambda x: sp.log(x, 10), 'abs': sp.Abs, 'e': sp.E}
    for b in range(2, 11): loc[f'LOG{b}'] = (lambda b: lambda x: sp.log(x, b))(b)
    e = sp.sympify(s, locals=loc, rational=True)
    return e.subs({sp.Symbol(k): v for k, v in env.items()}) if env else e
