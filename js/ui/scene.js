/* PARVOZ — kosmos sahnasi: sayyoralar, sariq taksi-raketa, tungi Nyu-York. Hammasi kod bilan chiziladi. */
(function () {
  'use strict';
  const KM = window.KM, { clamp } = KM; const SC = (KM.SC = {}); const TAU = Math.PI * 2;

  /* ---------- 3D qiymat-shovqin ---------- */
  const PT = new Uint8Array(512); { const r = KM.rng(20261); const a = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = r.int(0, i); [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) PT[i] = a[i & 255]; }
  const sm = (t) => t * t * (3 - 2 * t);
  const ns = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = sm(x - X), v = sm(y - Y), w = sm(z - Z); const h = (i, j, k) => PT[(PT[(PT[(X + i) & 255] + Y + j) & 255] + Z + k) & 255] / 255; const l = (a, b, t) => a + (b - a) * t; return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w); };
  const fbm = (x, y, z, o) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < o; i++) { s += a * ns(x, y, z); t += a; a *= 0.5; x *= 2.03; y *= 2.03; z *= 2.03; } return s / t; };
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const ramp = (st) => { const c = st.map(([p, h]) => [p, hex(h)]); return (t) => { if (t <= c[0][0]) return c[0][1]; for (let i = 1; i < c.length; i++) if (t <= c[i][0]) { const k = (t - c[i - 1][0]) / (c[i][0] - c[i - 1][0]), a = c[i - 1][1], b = c[i][1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; } return c[c.length - 1][1]; }; };
  /* n: 0 — Yer, 1..7 — sayyoralar, 8 — tungi Yer (Nyu-York) */
  const TX = {
    0: (() => { const land = ramp([[0.5, '#3c7d4c'], [0.62, '#8a9a57'], [0.75, '#c9b98a']]), sea = ramp([[0.2, '#0d3f73'], [0.5, '#1f77ab']]); return (x, y, z) => { const h = fbm(x * 1.7 + 4, y * 1.7, z * 1.7, 5), c = fbm(x * 2.6 + 9, y * 4 + 2, z * 2.6, 4); let q = h > 0.51 ? land(h) : sea(h + 0.05); if (Math.abs(y) > 0.8 + fbm(x * 4, y * 4, z * 4, 3) * 0.16) q = [236, 243, 247]; const k = clamp((c - 0.54) * 5, 0, 0.85); return [q[0] + (255 - q[0]) * k, q[1] + (255 - q[1]) * k, q[2] + (255 - q[2]) * k]; }; })(),
    1: (() => { const c = ramp([[0.25, '#5e6d78'], [0.5, '#93a4b0'], [0.72, '#c9d3d9']]); const cr = []; const r = KM.rng(11); for (let i = 0; i < 46; i++) { const a = r.f() * TAU, u = r.f() * 2 - 1, q = Math.sqrt(1 - u * u); cr.push([q * Math.cos(a), u, q * Math.sin(a), 0.05 + Math.pow(r.f(), 2.4) * 0.24]); } return (x, y, z) => { let t = fbm(x * 2.4, y * 2.4, z * 2.4, 5), k = 0; for (const p of cr) { const d = Math.hypot(x - p[0], y - p[1], z - p[2]) / p[3]; if (d < 1.25) k += d < 0.82 ? -0.13 * (1 - d * 0.3) : d < 1 ? 0.13 : 0.07 * (1.25 - d) * 4; } return c(t + k); }; })(),
    2: (() => { const c = ramp([[0.28, '#b56a1c'], [0.45, '#eaa93b'], [0.6, '#f8d27a'], [0.78, '#fff0c4']]); return (x, y, z) => { const w = fbm(x * 1.5, y * 1.5 + 5, z * 1.5, 3); return c(fbm(x * 1.2 + w * 1.6, y * 4.6 + w * 2.6 + Math.abs(x) * 0.8, z * 1.2, 4)); }; })(),
    3: (() => { const c = ramp([[0.3, '#5e2115'], [0.45, '#b8452a'], [0.58, '#e2734a'], [0.75, '#f6b183']]); return (x, y, z) => { if (y < -0.9 + fbm(x * 5, y * 5, z * 5, 3) * 0.12) return [246, 240, 234]; const wv = fbm(x * 6, y * 6 + 3, z * 6, 3) - 0.5; const cn = Math.exp(-Math.pow((y - 0.16 - wv * 0.34) / 0.026, 2)) * clamp((0.5 - Math.abs(x)) * 4, 0, 1) * 0.1; return c(fbm(x * 2.1 + 7, y * 2.1, z * 2.1, 6) - cn); }; })(),
    4: (() => { const c = ramp([[0.0, '#8a4a2a'], [0.22, '#cf8a56'], [0.4, '#f1d6ae'], [0.58, '#d9925e'], [0.75, '#f7e8cf'], [1, '#a95f38']]); return (x, y, z) => { const w = fbm(x * 2.2, y * 7, z * 2.2, 4); const lat = y + (w - 0.5) * 0.15; let t = 0.5 + 0.5 * Math.sin(lat * 15 + Math.sin(lat * 7) * 1.6); const e = Math.hypot((x - 0.32) / 0.27, (y - 0.34) / 0.13); let q = c(t * 0.8 + w * 0.2); if (e < 1.3 && z > 0) { const k = clamp(1.3 - e, 0, 1); const s = 0.8 + 0.2 * Math.sin(e * 14); q = [q[0] + (206 * s - q[0]) * k, q[1] + (82 * s - q[1]) * k, q[2] + (48 * s - q[2]) * k]; } return q; }; })(),
    5: (() => { const c = ramp([[0, '#a07c3f'], [0.35, '#d9b970'], [0.6, '#f3dfa6'], [1, '#c89f58']]); return (x, y, z) => c(0.5 + 0.42 * Math.sin(y * 17 + fbm(x * 2, y * 6, z * 2, 3) * 1.5) * (0.6 + 0.4 * Math.cos(y * 5))); })(),
    6: (() => { const c = ramp([[0, '#3aa7bd'], [0.5, '#7fdbe4'], [1, '#d3f7f5']]); return (x, y, z) => c(0.5 + 0.3 * Math.sin(x * 4 + 0.6) + (fbm(x * 5, y * 2, z * 2, 3) - 0.5) * 0.35); })(),
    7: (() => { const c = ramp([[0.2, '#14266f'], [0.45, '#2d58cf'], [0.62, '#5f94f2'], [0.8, '#dcebff']]); return (x, y, z) => { const w = fbm(x * 2, y * 6.5, z * 2, 5); let t = w * 0.8 + 0.12 * Math.sin(y * 11) + 0.08; const e = Math.hypot((x + 0.25) / 0.24, (y - 0.2) / 0.12); if (e < 1) t -= 0.25 * (1 - e); const s = Math.max(0, fbm(x * 3 + 8, y * 17, z * 3, 3) - 0.64) * 3; return c(t + s); }; })(),
    8: (() => { const sea = [9, 26, 48], ld = [20, 46, 62]; return (x, y, z) => { const h = fbm(x * 1.7 + 14, y * 1.7 + 3, z * 1.7, 5); if (h < 0.5) return sea; const d = fbm(x * 9 + 2, y * 9, z * 9, 3), g = fbm(x * 26, y * 26, z * 26, 2); const k = clamp((d - 0.47) * 6, 0, 1) * clamp((g - 0.42) * 5, 0, 1) * (h < 0.56 ? 1.2 : 0.75); return [ld[0] + 255 * k, ld[1] + 185 * k, ld[2] + 78 * k]; }; })(),
  };
  const cache = {};
  /* sayyora: kvadrat canvas, radius = 0.5*size (halqalisida kichikroq). Ish qatorlarga bo'lingan: sahifani to'xtatmay chizsa bo'ladi */
  const job = (n, size) => {
    const key = n + ':' + size; let py = 0;
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); const ring = n === 5 ? 1 : n === 6 ? 2 : 0; const R = size * (ring === 1 ? 0.3 : ring === 2 ? 0.36 : 0.47), cx = size / 2; const img = g.createImageData(size, size), D = img.data, f = TX[n]; const til = [0, 0.05, 0.1, 0.35, 0.12, -0.38, 1.3, 0.4, 0.3][n], ct = Math.cos(til), st = Math.sin(til); const lx = -0.52, ly = -0.5, lz = 0.69; const night = n === 8;
    const rows = (n0) => {
      for (const m = Math.min(size, py + n0); py < m; py++) for (let px = 0; px < size; px++) { const X = (px + 0.5 - cx) / R, Y = (py + 0.5 - cx) / R, d = X * X + Y * Y; if (d > 1.03) continue; const Z = Math.sqrt(Math.max(0, 1 - d)); const q = f(X * ct + Y * st, -X * st + Y * ct, Z); let l = clamp((X * lx + Y * ly + Z * lz) * 1.12 + 0.1, 0.055, 1.12); if (night) l = 0.95; const limb = 0.62 + 0.38 * Math.pow(Z, 0.55); const e = clamp((1 - Math.sqrt(d)) * R + 0.6, 0, 1), i = (py * size + px) * 4; let r0 = q[0] * l * limb, g0 = q[1] * l * limb, b0 = q[2] * l * limb; const rim = Math.pow(1 - Z, 3) * (night ? 0.55 : 0.3) * clamp(l + 0.25, 0, 1); D[i] = r0 + 110 * rim; D[i + 1] = g0 + 170 * rim; D[i + 2] = b0 + 215 * rim; D[i + 3] = 255 * e; }
      return py >= size; };
    const done = () => {
    const ball = document.createElement('canvas'); ball.width = ball.height = size; ball.getContext('2d').putImageData(img, 0, 0);
    const rings = (front) => { g.save(); g.translate(cx, cx); g.rotate(ring === 1 ? -0.38 : 1.25); g.scale(1, ring === 1 ? 0.3 : 0.22); g.beginPath(); g.rect(-size, front ? 0 : -size * 2, size * 2, size * 2); g.clip(); const L0 = ring === 1 ? [[1.24, 0.1, '#8c743f', 0.55], [1.37, 0.17, '#e3cb8c', 0.92], [1.56, 0.03, '#5e4e2c', 0.5], [1.6, 0.1, '#cdb072', 0.8]] : [[1.3, 0.025, '#cdf5f7', 0.75], [1.4, 0.012, '#cdf5f7', 0.4]]; L0.forEach(([a, w, col, al]) => { g.beginPath(); g.arc(0, 0, R * (a + w / 2), 0, TAU); g.lineWidth = R * w; g.strokeStyle = col; g.globalAlpha = al; g.stroke(); }); g.restore(); };
    if (ring) rings(false); g.drawImage(ball, 0, 0); if (ring) rings(true); cache[key] = c; return c; };
    return { rows, done };
  };
  SC.planet = (n, size) => { const k = n + ':' + size; if (cache[k]) return cache[k]; const j = job(n, size); j.rows(size); return j.done(); };
  /* fonda, 6 ms dan bo'lib chizadi; tayyor bo'lsa darhol qaytaradi */
  const queue = []; let busy = false;
  const work = () => { const t = performance.now(); while (queue.length && performance.now() - t < 6) { const q = queue[0]; if (q.live && !q.live()) { queue.shift(); continue; } if (cache[q.k]) { queue.shift(); q.cb(cache[q.k]); continue; } q.j = q.j || job(q.n, q.size); if (q.j.rows(4)) { queue.shift(); q.cb(q.j.done()); } } busy = queue.length > 0; if (busy) setTimeout(work, 4); };
  SC.planetSoon = (n, size, cb, live) => { const k = n + ':' + size; if (cache[k]) { cb(cache[k]); return; } queue.push({ n, size, k, cb, live }); if (!busy) { busy = true; setTimeout(work, 30); } };
  SC.planetEl = (n, px, cls) => { const s = Math.min(560, Math.round(px * Math.min(2, window.devicePixelRatio || 1))); const c = document.createElement('canvas'); c.width = c.height = s; const put = (src) => { const g = c.getContext('2d'); g.clearRect(0, 0, s, s); g.drawImage(src, 0, 0, s, s); }; if (!cache[n + ':' + s]) put(SC.planet(n, 48)); SC.planetSoon(n, s, put); c.style.width = c.style.height = px + 'px'; c.className = 'plt ' + (cls || ''); c.setAttribute('aria-hidden', 'true'); return c; };

  /* ---------- sariq taksi-raketa (SVG) ---------- */
  SC.ship = (parts, flame) => {
    const h = (k) => parts.includes(k); const K = '#17242f';
    const chk = () => { let s = ''; for (let i = 0; i < 17; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) s += `<rect x="${84 + i * 7}" y="${91 + j * 6}" width="7" height="6"/>`; return `<g fill="${K}">${s}</g>`; };
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 190" width="300" height="190">
<defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset=".45" stop-color="#ffc21a"/><stop offset="1" stop-color="#d98a06"/></linearGradient><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8f6ff"/><stop offset=".5" stop-color="#4bb3d6"/><stop offset="1" stop-color="#0f4a69"/></linearGradient><linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe8ee"/><stop offset="1" stop-color="#7c8f9d"/></linearGradient><linearGradient id="f" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff6c9"/><stop offset=".35" stop-color="#ffb547"/><stop offset="1" stop-color="#ff5a3c" stop-opacity="0"/></linearGradient><linearGradient id="l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff3b8" stop-opacity=".85"/><stop offset="1" stop-color="#fff3b8" stop-opacity="0"/></linearGradient></defs>
${h('lamp') ? '<path d="M262 100 L300 82 L300 128 Z" fill="url(#l)"/>' : ''}
${h('neon') ? '<ellipse cx="146" cy="139" rx="86" ry="9" fill="#6fe3c1" opacity=".55"/>' : ''}
${flame ? `<path d="M52 80 Q18 86 0 97 Q18 108 52 114 Z" fill="url(#f)"/>${h('boost') ? '<path d="M68 141 Q42 144 30 149 Q42 154 68 156 Z" fill="url(#f)"/>' : ''}` : ''}
${h('solar') ? `<g stroke="${K}" stroke-width="2.4"><path d="M128 62 L112 14 L172 14 L166 62 Z" fill="#1c4f8a"/><path d="M118 30 H169 M123 46 H167 M132 14 L141 62 M152 14 L153 62" fill="none" stroke="#7cc4ff" stroke-width="1.6"/></g>` : ''}
<g stroke="${K}" stroke-width="3" stroke-linejoin="round">
<path d="${h('fins') ? 'M104 66 L56 18 L50 24 L66 76 Z' : 'M100 68 L66 38 L62 44 L70 78 Z'}" fill="#ff7a45"/><path d="${h('fins') ? 'M104 128 L56 176 L50 170 L66 118 Z' : 'M100 126 L66 156 L62 150 L70 116 Z'}" fill="#d9531f"/>
<path d="M66 76 L50 80 L50 114 L66 118 Z" fill="url(#m)"/>
${h('dish') ? '<path d="M104 62 L98 40" fill="none"/><path d="M84 42 Q96 20 114 34 Q104 50 84 42 Z" fill="url(#m)"/><circle cx="92" cy="26" r="3.4" fill="#ff7a45" stroke-width="2"/>' : ''}
<path d="M66 72 Q100 56 160 58 Q226 62 268 97 Q226 132 160 136 Q100 138 66 122 Z" fill="url(#b)"/>
<path d="M226 71 Q250 82 268 97 Q250 112 226 123 Q236 97 226 71 Z" fill="${h('nose') ? '#ffe9a3' : '#eaf2f7'}"/>
</g>
${h('check') ? chk() : ''}
<g stroke="${K}" stroke-width="3"><circle cx="190" cy="84" r="17" fill="url(#g)"/>${h('win2') ? '<circle cx="146" cy="80" r="11" fill="url(#g)"/><circle cx="114" cy="80" r="8" fill="url(#g)"/>' : ''}</g><path d="M180 78 Q186 70 195 71" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/>
<text x="150" y="124" font-family="Archivo, Arial, sans-serif" font-weight="800" font-size="15" text-anchor="middle" fill="${K}">3P14</text>
${h('taxi') ? `<g><rect x="136" y="39" width="58" height="20" rx="5" fill="#fffbe8" stroke="${K}" stroke-width="3"/><text x="165" y="54" font-family="Archivo, Arial, sans-serif" font-weight="800" font-size="14" text-anchor="middle" fill="${K}">TAXI</text></g>` : ''}
${h('boost') ? `<path d="M68 138 H128 Q142 140 148 148 Q142 157 128 158 H68 Z" fill="url(#m)" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>` : ''}
${h('lamp') ? `<circle cx="256" cy="100" r="6" fill="#fff6c9" stroke="${K}" stroke-width="2.5"/>` : ''}
${h('flag') ? `<g stroke="${K}" stroke-width="2"><path d="M74 70 V34" /><path d="M74 34 H48 V50 H74 Z" fill="#fff"/><path d="M74 34 H65.500 V50 H74 Z" fill="#ff8a1f"/><path d="M56.500 34 H48 V50 H56.500 Z" fill="#1d5fb4"/></g>` : ''}
${h('crown') ? '<g fill="#6fe3c1" stroke="#17242f" stroke-width="2" stroke-linejoin="round"><path d="M206 60 L198 34 L212 54 L216 28 L222 58 L236 36 L230 66 Z"/></g>' : ''}</svg>`;
  };
  const shipImg = {};
  SC.shipImage = (parts, cb) => { const k = parts.join(); if (shipImg[k] && shipImg[k].complete && shipImg[k].naturalWidth) return shipImg[k]; if (!shipImg[k]) { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(SC.ship(parts, false)); i.onload = () => cb && cb(); shipImg[k] = i; } return null; };

  /* ---------- tungi Nyu-York ---------- */
  /* lit: 8 ta sayyora ulushi (0..1), boss: g'alaba qilingan sayyoralar */
  SC.city = (W, H, lit, boss, dpr) => {
    const c = document.createElement('canvas'); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); const g = c.getContext('2d'); g.scale(dpr, dpr); const base = H * 0.86; const win = []; const u = clamp(W / 1200, 0.42, 1.25); const big = clamp(H / 322, 0.42, 1.2); const total = lit.reduce((a, b) => a + b, 0) / 8;
    const glow = g.createLinearGradient(0, 0, 0, H); glow.addColorStop(0, 'rgba(255,170,80,0)'); glow.addColorStop(0.75, `rgba(255,160,84,${0.05 + 0.3 * total})`); glow.addColorStop(1, `rgba(255,190,110,${0.08 + 0.3 * total})`); g.fillStyle = glow; g.fillRect(0, 0, W, H);
    const COL = ['#ffd68a', '#ffe9b8', '#ffc25e', '#cfe8ff', '#ffb36b'];
    const back = KM.rng(41); g.fillStyle = '#12304480'; for (let x = -10; x < W; ) { const w = back.int(18, 46) * u, h = back.int(38, 118) * big; g.fillStyle = '#143247'; g.fillRect(x, base - h, w, h); x += w * 0.86; }
    const r = KM.rng(1898); const D = (x) => clamp(Math.floor((x / W) * 8), 0, 7);
    /* bino: derazalar bilan */
    const bld = (x, w, h, col, o = {}) => { const y = base - h; g.fillStyle = col; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.045)'; g.fillRect(x, y, w * 0.28, h); const px = o.px || clamp(4.6 * u, 3, 6), py = o.py || 6.4 * clamp(u, 0.7, 1.1); const n = Math.max(1, Math.floor((w - 4) / px)), ox = x + (w - n * px) / 2; const f = lit[D(x + w / 2)]; for (let i = 0; i < n; i++) for (let yy = y + 6; yy < base - 5; yy += py) { const q = r.f(), cc = COL[Math.floor(r.f() * 5)], tw = r.f(); if (o.gap && i % o.gap === o.gap - 1) continue; if (q < 0.012 + f * 0.62) { g.globalAlpha = 0.55 + 0.45 * tw; g.fillStyle = cc; g.fillRect(ox + i * px + px * 0.2, yy, px * 0.56, py * 0.46); if (tw > 0.93) win.push([ox + i * px + px * 0.2, yy, px * 0.56, py * 0.46, cc]); } else { g.globalAlpha = 1; g.fillStyle = 'rgba(140,180,205,.06)'; g.fillRect(ox + i * px + px * 0.2, yy, px * 0.56, py * 0.46); } } g.globalAlpha = 1; };
    const dark = ['#0d2536', '#0f2a3d', '#0b2131', '#113046']; for (let x = W * 0.09; x < W * 1.01; ) { const w = r.int(26, 58) * u, m = Math.sin(((x / W) * 1.15 + 0.05) * Math.PI); const h = (r.int(34, 74) + 58 * Math.max(0, m) * r.f()) * big; bld(x, w, h, r.pick(dark)); if (r.bool(0.3)) { g.fillStyle = '#0d2536'; g.fillRect(x + w * 0.35, base - h - 9 * big, w * 0.2, 9 * big); } x += w + r.int(0, 3); }
    const top = (n, col) => (boss.includes(n) ? col : '#17394f'); const halo = (x, y, R, col) => { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, col + 'aa'); q.addColorStop(1, col + '00'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); }; const tri = (p, col) => { g.fillStyle = col; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill(); }; const pc = KM.planets.map((p) => p.color);
    /* One World Trade Center */
    { const x = W * 0.2, w = 40 * u, h = 176 * big, y = base - h; bld(x, w, h, '#12344b', { px: 5 * u }); tri([[x, y], [x + w / 2, y - 10 * big], [x + w, y], [x + w * 0.78, base], [x + w * 0.22, base]], 'rgba(150,205,235,.07)'); g.fillStyle = top(1, pc[0]); g.fillRect(x + w / 2 - 1.3, y - 44 * big, 2.6, 44 * big); if (boss.includes(1)) halo(x + w / 2, y - 40 * big, 24 * big, pc[0]); }
    /* Woolworth uslubidagi minora */
    { const x = W * 0.315, w = 34 * u, h = 112 * big; bld(x, w, h, '#163a50'); tri([[x + 4 * u, base - h], [x + w / 2, base - h - 30 * big], [x + w - 4 * u, base - h]], top(2, pc[1])); if (boss.includes(2)) halo(x + w / 2, base - h - 16 * big, 24 * big, pc[1]); }
    /* Empire State */
    { const x = W * 0.45, w = 62 * u; bld(x, w, 92 * big, '#14364c'); bld(x + w * 0.13, w * 0.74, 150 * big, '#173c54'); bld(x + w * 0.27, w * 0.46, 176 * big, '#1b435c'); g.fillStyle = top(4, pc[3]); g.fillRect(x + w * 0.38, base - 192 * big, w * 0.24, 17 * big); tri([[x + w * 0.43, base - 192 * big], [x + w * 0.5, base - 236 * big], [x + w * 0.57, base - 192 * big]], top(4, pc[3])); if (boss.includes(4)) halo(x + w / 2, base - 200 * big, 40 * big, pc[3]); }
    /* Chrysler */
    { const x = W * 0.585, w = 40 * u, h = 138 * big, y = base - h; bld(x, w, h, '#15394f'); const m = x + w / 2; for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#1c4863' : top(5, pc[4]); g.beginPath(); g.ellipse(m, y, w * (0.44 - i * 0.09), (30 + i * 5) * big * 0.8, 0, Math.PI, TAU); g.fill(); } tri([[m - 3 * u, y - 24 * big], [m, y - 64 * big], [m + 3 * u, y - 24 * big]], top(5, pc[4])); if (boss.includes(5)) halo(m, y - 20 * big, 32 * big, pc[4]); }
    /* 432 Park */
    { const x = W * 0.7, w = 18 * u, h = 196 * big; bld(x, w, h, '#1a4059', { px: 5.2 * u, py: 9 * clamp(u, 0.7, 1.1) }); g.fillStyle = top(6, pc[5]); g.fillRect(x, base - h - 3, w, 4); if (boss.includes(6)) halo(x + w / 2, base - h, 22 * big, pc[5]); }
    /* Hearst / Citigroup qiya tomi */
    { const x = W * 0.8, w = 40 * u, h = 118 * big; bld(x, w, h, '#143850'); tri([[x, base - h], [x + w, base - h], [x + w, base - h - 28 * big]], top(7, pc[6])); if (boss.includes(7)) halo(x + w * 0.8, base - h - 10 * big, 24 * big, pc[6]); }
    { const x = W * 0.905, w = 46 * u, h = 96 * big; bld(x, w, h, '#133449'); g.fillStyle = top(3, pc[2]); g.fillRect(x + w * 0.2, base - h - 6 * big, w * 0.6, 6 * big); if (boss.includes(3)) halo(x + w / 2, base - h - 4, 26 * big, pc[2]); }
    /* suv */
    const wt = g.createLinearGradient(0, base, 0, H); wt.addColorStop(0, '#0a2231'); wt.addColorStop(1, '#061019'); g.fillStyle = wt; g.fillRect(0, base, W, H - base); g.save(); g.globalAlpha = 0.22; g.translate(0, base * 2); g.scale(1, -1); g.drawImage(c, 0, Math.round((base - (H - base)) * dpr), c.width, Math.round((H - base) * dpr), 0, base - (H - base), W, H - base); g.restore(); for (let i = 0; i < 46; i++) { const y = base + 2 + r.f() * (H - base), x = r.f() * W; g.fillStyle = `rgba(255,214,150,${0.03 + 0.13 * lit[D(x)]})`; g.fillRect(x, y, r.int(14, 60) * u, 1.2); }
    /* Ozodlik haykali */
    { const x = W * 0.055, s = 0.62 * big, b = base + 2; const sc = boss.includes(8) ? '#8ff0d2' : '#2c6a68'; g.fillStyle = '#12303f'; g.fillRect(x - 28 * s, b - 6 * s, 56 * s, 8 * s); g.fillStyle = '#1b4152'; g.fillRect(x - 15 * s, b - 38 * s, 30 * s, 34 * s); tri([[x - 11 * s, b - 38 * s], [x - 7 * s, b - 84 * s], [x + 7 * s, b - 84 * s], [x + 11 * s, b - 38 * s]], sc); g.fillStyle = sc; g.beginPath(); g.arc(x, b - 91 * s, 6 * s, 0, TAU); g.fill(); for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.36; tri([[x + Math.cos(a - 0.09) * 6 * s, b - 93 * s + Math.sin(a - 0.09) * 6 * s], [x + Math.cos(a) * 14 * s, b - 93 * s + Math.sin(a) * 14 * s], [x + Math.cos(a + 0.09) * 6 * s, b - 93 * s + Math.sin(a + 0.09) * 6 * s]], sc); } tri([[x + 5 * s, b - 82 * s], [x + 13 * s, b - 114 * s], [x + 17 * s, b - 113 * s], [x + 9 * s, b - 74 * s]], sc); g.fillStyle = total > 0 ? '#ffd27a' : '#6d7f88'; g.beginPath(); g.ellipse(x + 15.5 * s, b - 121 * s, 3.6 * s, 6.5 * s, 0, 0, TAU); g.fill(); if (total > 0) halo(x + 15.5 * s, b - 121 * s, 24 * s, '#ffc25e'); }
    return { c, win, base };
  };

  /* ---------- bosh sahifa kosmosi ----------
     Qatlamlar: qo'zg'almas fon (bir marta chiziladi), yulduz ustunlari (har kadrda bittasi), sayyora, raketa atrofidagi kichik canvas.
     Videokartasi eski kompyuterda ham silliq yurishi uchun har kadrda ekranning faqat kichik qismi yangilanadi. */
  const memo = {}; const keep = (slot, key, f) => { const m = memo[slot]; if (m && m.key === key) return m.v; const v = f(); memo[slot] = { key, v }; return v; };
  const sky = (W, H) => {
      const bg = document.createElement('canvas'); bg.width = Math.round(W / 2); bg.height = Math.round(H / 2); const q = bg.getContext('2d'); q.scale(0.5, 0.5); const l = q.createLinearGradient(0, 0, 0, H); l.addColorStop(0, '#04101b'); l.addColorStop(0.45, '#0a2438'); l.addColorStop(0.78, '#17455a'); l.addColorStop(1, '#2a5a66'); q.fillStyle = l; q.fillRect(0, 0, W, H);
      const cl = document.createElement('canvas'), n = 150, m = Math.max(40, Math.round((n * H) / W)); cl.width = n; cl.height = m; const cg = cl.getContext('2d'), im = cg.createImageData(n, m); for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / m; const w = fbm(u * 3.4 + 2, v * 3 * (H / W) + 1, 3.3, 4); const a = fbm(u * 4 + w * 2.4, v * 4 * (H / W) + w * 1.8, 7.7, 5); const band = Math.exp(-Math.pow((v - 0.1 - u * 0.42 + (w - 0.5) * 0.5) / 0.23, 2)); const k = clamp((a - 0.36) * 2.4, 0, 1) * band; const h = fbm(u * 2.2 + 11, v * 2.2, 1.2, 3); const A = h > 0.52 ? [255, 104, 116] : [92, 214, 200], B = [124, 150, 255], z = clamp(Math.abs(h - 0.52) * 9, 0, 1); const i = (y * n + x) * 4; im.data[i] = B[0] + (A[0] - B[0]) * z; im.data[i + 1] = B[1] + (A[1] - B[1]) * z; im.data[i + 2] = B[2] + (A[2] - B[2]) * z; im.data[i + 3] = 148 * k; } cg.putImageData(im, 0, 0); q.imageSmoothingQuality = 'high'; q.globalCompositeOperation = 'screen'; q.drawImage(cl, 0, 0, W, H); q.globalCompositeOperation = 'source-over';
      const r = KM.rng(5); const N = Math.round((W * H) / 3600); q.scale(1, 1); for (let i = 0; i < N; i++) { const s = r.f(); q.globalAlpha = 0.25 + 0.5 * r.f(); q.fillStyle = r.pick(['#fff', '#cfe6ff', '#ffe9c4']); const z = s > 0.9 ? 2.6 : 1.7; q.fillRect(r.f() * W, r.f() * H * 0.86, z, z); } q.globalAlpha = 1;
      return bg;
  };
  SC.space = (cv, o) => {
    const N = 8; let W, H, dpr, city, stars = [], raf = null, on = true, last = 0, t0 = performance.now(), mx = 0, my = 0, sx = 0, sy = 0, turn = 0, winT = 0, px, py, R, nar, ax, ay, q1, S, box = null, pmoved = ''; const parts = []; let fly = null, ver = 0;
    const g0 = cv.getContext('2d', { alpha: false }); const lay = (cls) => { const c = document.createElement('canvas'); c.className = 'ly ' + (cls || ''); c.setAttribute('aria-hidden', 'true'); return c; };
    const strips = Array.from({ length: N }, () => lay()), plc = lay(), shc = lay(); cv.after(...strips, plc, shc); const sg = strips.map((c) => c.getContext('2d')), g = shc.getContext('2d');
    const place = (c, x, y, w, h) => { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.width = w + 'px'; c.style.height = h + 'px'; c.style.left = x + 'px'; c.style.top = y + 'px'; };
    const bez = (k) => [0, 1].map((i) => (1 - k) * (1 - k) * [ax, ay][i] + 2 * k * (1 - k) * q1[i] + k * k * [px, py][i]);
    const k0 = () => 0.1 + o.at() * 0.5;
    /* raketa matnlar ustiga tushmasin: joy topilguncha yo'lni pastga suramiz */
    const route = () => {
      ax = nar ? W * 0.1 : W * 0.5; ay = nar ? H * 0.3 : H * 0.62; q1 = [nar ? W * 0.42 : W * 0.6, nar ? H * 0.36 : H * 0.62]; if (nar) return;
      const b = cv.parentElement.getBoundingClientRect(), bl = KM.$$('.in > *', cv.parentElement).map((e) => e.getBoundingClientRect()).map((r) => [r.left - b.left, r.top - b.top, r.right - b.left, r.bottom - b.top]); const y0 = ay;
      const hit = () => { const [X, Y] = bez(k0()), w = 150 * S + 14, h = 80 * S + 16, r2 = R * 0.2 + 8; return bl.some((r) => (X - w < r[2] && X + w > r[0] && Y - h < r[3] && Y + h > r[1]) || (ax - r2 < r[2] && ax + r2 > r[0] && ay - r2 < r[3] && ay + r2 > r[1])); };
      while (hit() && ay < H * 0.84) { ay += 8; q1[1] = ay; } if (hit()) { ay = y0; q1[1] = y0; }
    };
    const setBox = (whole) => { const m = 92 * S + 118; const a = whole ? Array.from({ length: 13 }, (_, i) => bez(k0() + (1 - k0()) * (i / 12))) : [bez(k0())]; const xs = a.map((p) => p[0]), ys = a.map((p) => p[1]); const x = Math.floor(Math.max(0, Math.min(...xs) - m)), y = Math.floor(Math.max(0, Math.min(...ys) - m)); box = [x, y, Math.ceil(Math.min(W, Math.max(...xs) + m)) - x, Math.ceil(Math.min(H, Math.max(...ys) + m)) - y]; place(shc, ...box); };
    const planet = () => {
      const n = o.cur(), col = KM.planets[n - 1].color, mul = n === 5 ? 1.55 : n === 6 ? 1.3 : 1.06, h = Math.ceil(R * Math.max(1.5, mul)); place(plc, Math.round(px - h), Math.round(py - h), h * 2, h * 2); const v = ++ver;
      const put = (src) => { if (v !== ver) return; const q = plc.getContext('2d'); q.setTransform(dpr, 0, 0, dpr, 0, 0); q.clearRect(0, 0, h * 2, h * 2); const l = q.createRadialGradient(h, h, R * 0.7, h, h, R * 1.5); l.addColorStop(0, col + '55'); l.addColorStop(1, col + '00'); q.fillStyle = l; q.beginPath(); q.arc(h, h, R * 1.5, 0, TAU); q.fill(); q.imageSmoothingQuality = 'high'; q.drawImage(src, h - R * mul, h - R * mul, R * 2 * mul, R * 2 * mul); };
      const sz = Math.min(560, Math.round((R * 2 * dpr) / 40) * 40); if (!cache[n + ':' + sz]) put(SC.planet(n, 120)); SC.planetSoon(n, sz, put, () => on && v === ver);
    };
    const build = () => {
      const b = cv.parentElement.getBoundingClientRect(); W = Math.max(320, Math.round(b.width)); H = Math.max(420, Math.round(b.height)); dpr = Math.min(1.6, window.devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
      nar = W < 760; R = nar ? Math.min(W * 0.27, H * 0.16) : Math.min(W * 0.165, H * 0.25); px = nar ? W * 0.96 : W * 0.78; py = nar ? H * 0.12 : H * 0.35; S = nar ? 0.4 : clamp(W / 2200, 0.46, 0.72); route();
      const r = KM.rng(5); stars = Array.from({ length: N }, () => []); const sw = Math.ceil(W / N), sh = Math.ceil(H * 0.72); for (let i = 0; i < Math.round(W / 16); i++) { const x = r.f() * W, k = Math.min(N - 1, Math.floor(x / sw)); stars[k].push([clamp(x - k * sw, 3, sw - 3), 3 + r.f() * (sh - 6), 0.7 + r.f() * 1.5, r.f() * TAU, 0.6 + r.f() * 1.8, r.pick(['#fff', '#bfe0ff', '#ffe2ad'])]); }
      strips.forEach((c, i) => { place(c, i * sw, 0, sw, sh); strip(i, 0); });
      const ch = clamp(H * 0.42, 150, 380), lit = o.lit(), boss = o.boss(); city = keep('city', [W, ch, dpr, lit, boss].join(), () => SC.city(W, ch, lit, boss, dpr)); city.h = ch; city.off = [];
      g0.setTransform(dpr, 0, 0, dpr, 0, 0); g0.drawImage(keep('sky', W + ':' + H, () => sky(W, H)), 0, 0, W, H);
      /* yo'l: o'tilgan sayyoradan hozirgisiga */
      const col = KM.planets[o.cur() - 1].color; g0.strokeStyle = col; g0.lineWidth = 3.2; g0.lineCap = 'round'; g0.setLineDash([1, 11]); g0.beginPath(); g0.moveTo(ax, ay); g0.quadraticCurveTo(q1[0], q1[1], px, py); g0.globalAlpha = 0.85; const road = () => { g0.stroke(); g0.setLineDash([]); g0.globalAlpha = 1; const r2 = R * 0.2; g0.drawImage(SC.planet(o.prev(), 120), ax - r2, ay - r2, r2 * 2, r2 * 2); };
      const town = () => { g0.save(); g0.globalAlpha = 1; g0.drawImage(city.c, 0, H - ch, W, ch); g0.restore(); }; if (ay > H * 0.63) { town(); road(); } else { road(); town(); }
      planet(); pmoved = ''; setBox(!!fly);
    };
    const strip = (i, t, still) => { const q = sg[i], c = strips[i]; q.setTransform(dpr, 0, 0, dpr, 0, 0); q.clearRect(0, 0, c.width, c.height); for (const s of stars[i]) { q.globalAlpha = still ? 0.8 : 0.35 + 0.6 * Math.abs(Math.sin(t * s[4] * 0.6 + s[3])); q.fillStyle = s[5]; q.beginPath(); q.arc(s[0], s[1], s[2], 0, TAU); q.fill(); } };
    const ship = () => SC.shipImage(o.parts(), () => { if (KM.reduced()) draw(performance.now()); });
    /* uchar yulduz: brauzerning o'zi suradi */
    const shoot = () => { const d = document.createElement('i'); d.className = 'ly sht'; d.style.left = Math.random() * W * 0.6 + 'px'; d.style.top = Math.random() * H * 0.25 + 'px'; shc.after(d); if (!d.animate) { d.remove(); return; } d.animate([{ transform: 'rotate(21.8deg) translateX(0)', opacity: 1 }, { transform: 'rotate(21.8deg) translateX(533px)', opacity: 0 }], { duration: 1500 }).onfinish = () => d.remove(); };
    const draw = (now) => {
      const t = (now - t0) / 1000, still = KM.reduced(), dt = clamp(last ? now - last : 16, 0, 60) / 33; last = now;
      if (still) for (let i = 0; i < N; i++) strip(i, 0, true);
      else {
        turn = (turn + 1) % N; strip(turn, t);
        if (now - winT > 260) { winT = now; const cy = H - city.h; for (let i = 0; i < city.win.length; i++) { const w = city.win[i], f = Math.sin(t * 0.7 + i * 2.7) > 0.86; if (f !== !!city.off[i]) { city.off[i] = f; g0.fillStyle = f ? '#0b2131' : w[4]; g0.fillRect(w[0], cy + w[1], w[2], w[3]); } } }
        const e = 1 - Math.pow(0.95, dt); sx += (mx - sx) * e; sy += (my - sy) * e; const m = `translate(${(-sx * 16).toFixed(1)}px,${(-sy * 10).toFixed(1)}px)`; if (m !== pmoved) { pmoved = m; plc.style.transform = m; }
        if (Math.random() < 0.0016 * dt) shoot();
      }
      /* raketa */
      const f = fly ? clamp((now - fly.t) / 1500, 0, 1) : 0, u0 = k0(); const k = clamp(u0 + f * f * (1 - u0), 0, 1); let [X, Y] = bez(k); const dx = 2 * (1 - k) * (q1[0] - ax) + 2 * k * (px - q1[0]), dy = 2 * (1 - k) * (q1[1] - ay) + 2 * k * (py - q1[1]); const ang = Math.atan2(dy, dx) + (still ? 0 : Math.sin(t * 1.3) * 0.025); if (!still) Y += Math.sin(t * 1.1) * 5; const z = S * (1 - f * 0.86);
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, shc.width, shc.height); g.setTransform(dpr, 0, 0, dpr, -box[0] * dpr, -box[1] * dpr);
      if (!still) { for (let i = (f ? 4 : 1) * dt; i > 0; i--) if (Math.random() < i) parts.push({ x: X - Math.cos(ang) * 92 * z, y: Y - Math.sin(ang) * 92 * z, a: ang + Math.PI + (Math.random() - 0.5) * 0.4, v: 1.1 + Math.random() * 1.9, l: 1, s: (3 + Math.random() * 5) * z * 1.6 }); g.globalCompositeOperation = 'lighter'; for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.l -= 0.03 * dt; if (p.l <= 0) { parts.splice(i, 1); continue; } p.x += Math.cos(p.a) * p.v * dt; p.y += Math.sin(p.a) * p.v * dt; g.globalAlpha = p.l * 0.75; g.fillStyle = p.l > 0.7 ? '#fff0b8' : p.l > 0.4 ? '#ffa044' : '#ff5a3c'; g.beginPath(); g.arc(p.x, p.y, p.s * (0.35 + p.l * 0.75), 0, TAU); g.fill(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
      const im = ship(); if (im && f < 1) { g.save(); g.translate(X, Y); g.rotate(ang); g.scale(z, z); g.drawImage(im, -150, -97, 300, 190); g.restore(); }
      if (fly && f >= 1) { const cb = fly.cb; fly = null; cb(); }
    };
    const loop = (n) => { if (!on) return; if (!cv.isConnected) { stop(); return; } draw(n); if (on) raf = requestAnimationFrame(loop); };
    const go = () => { cancelAnimationFrame(raf); if (KM.reduced()) draw(performance.now()); else raf = requestAnimationFrame(loop); };
    let rt; const rs = () => { clearTimeout(rt); rt = setTimeout(() => { if (cv.isConnected) { const b = cv.parentElement.getBoundingClientRect(); if (Math.abs(b.width - W) > 1 || Math.abs(b.height - H) > 40) { build(); go(); } } }, 120); }; const mv = (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
    const stop = () => { on = false; cancelAnimationFrame(raf); window.removeEventListener('resize', rs); window.removeEventListener('pointermove', mv); }; window.addEventListener('resize', rs); window.addEventListener('pointermove', mv, { passive: true }); build(); go();
    return { stop, launch(cb) { if (KM.reduced()) { cb(); return; } fly = { t: performance.now(), cb }; setBox(true); }, redraw() { build(); go(); } };
  };

  /* ---------- effektlar: uchqunlar ---------- */
  /* tezligi vaqtga bog'liq (sekin kompyuterda cho'zilmaydi); canvas faqat uchqun yetadigan joyni egallaydi va tugagach olib tashlanadi */
  SC.burst = (x, y, n = 46, cols) => {
    if (KM.reduced()) return; const w = Math.min(innerWidth, 640), h = Math.min(innerHeight, 560), bx = Math.round(clamp(x - w / 2, 0, innerWidth - w)), by = Math.round(clamp(y - 230, 0, innerHeight - h)); const cv = document.createElement('canvas'); cv.className = 'spk'; cv.width = w; cv.height = h; cv.style.left = bx + 'px'; cv.style.top = by + 'px'; document.body.append(cv); const old = KM.$$('canvas.spk'); if (old.length > 4) old[0].remove();
    const g = cv.getContext('2d'), C = cols || ['#ffc21a', '#ff7a45', '#6fe3c1', '#7cc4ff', '#ffffff']; let ps = Array.from({ length: n }, (_, i) => { const a = Math.random() * TAU, v = 2.5 + Math.random() * 8; return { x: x - bx, y: y - by, a: Math.cos(a) * v, b: Math.sin(a) * v - 3.5, l: 1, s: 3 + Math.random() * 6, c: C[i % C.length], r: Math.random() * 3, w: (Math.random() - 0.5) * 0.4, q: i % 3 }; }), last = 0;
    const f = (now) => { if (!cv.isConnected) return; const k = clamp(last ? (now - last) / 16.7 : 1, 0, 4); last = now; g.clearRect(0, 0, w, h); ps = ps.filter((p) => p.l > 0 && p.y < h + 10); for (const p of ps) { p.x += p.a * k; p.y += p.b * k; p.b += 0.24 * k; p.a *= Math.pow(0.985, k); p.l -= 0.014 * k; p.r += p.w * k; g.globalAlpha = clamp(p.l * 1.4, 0, 1); g.fillStyle = p.c; g.save(); g.translate(p.x, p.y); g.rotate(p.r); if (p.q) g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); else { g.beginPath(); g.arc(0, 0, p.s / 2.4, 0, TAU); g.fill(); } g.restore(); } if (ps.length) requestAnimationFrame(f); else cv.remove(); }; requestAnimationFrame(f);
  };
  SC.burstAt = (el, n) => { if (!el) return; const b = el.getBoundingClientRect(); SC.burst(b.left + b.width / 2, b.top + b.height / 2, n); };

  /* ---------- bosslar ---------- */
  const eye = (x, y, r, a) => `<g class="eye"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.08}" fill="#fff" stroke="#10202c" stroke-width="4"/><circle cx="${x + r * 0.22}" cy="${y + r * 0.12}" r="${r * 0.5}" fill="#10202c"/><circle cx="${x + r * 0.05}" cy="${y - r * 0.12}" r="${r * 0.17}" fill="#fff"/>${a ? `<path d="M${x - r * 1.25} ${y - r * 1.5 * (a > 0 ? 1 : 0.75)} L${x + r * 1.25} ${y - r * 1.5 * (a > 0 ? 0.75 : 1) * 1}" stroke="#10202c" stroke-width="6" stroke-linecap="round"/>` : ''}</g>`; const mouth = (x, y, w) => `<path d="M${x - w} ${y} Q${x} ${y + w * 0.7} ${x + w} ${y} Z" fill="#10202c"/><path d="M${x - w * 0.55} ${y + 1} l${w * 0.18} ${w * 0.26} l${w * 0.18} ${-w * 0.26} M${x + w * 0.2} ${y + 1} l${w * 0.18} ${w * 0.26} l${w * 0.18} ${-w * 0.26}" fill="#fff" stroke="#fff" stroke-width="2"/>`;
  SC.bossArt = (n) => { const c = KM.planets[n - 1].color, K = '#10202c', st = `stroke="${K}" stroke-width="6" stroke-linejoin="round"`; const d = `color-mix(in srgb, ${c} 68%, #10202c)`; const A = {
    1: `<circle cx="150" cy="52" r="28" fill="${c}" ${st}/><rect x="42" y="98" width="216" height="74" rx="22" fill="${c}" ${st}/><circle cx="150" cy="218" r="28" fill="${d}" ${st}/>${eye(112, 130, 18, 1)}${eye(188, 130, 18, -1)}${mouth(150, 150, 24)}`,
    2: `<path d="M22 118 Q10 88 44 86 L256 86 Q290 88 278 118 L266 168 Q262 186 240 186 L60 186 Q38 186 34 168 Z" fill="${c}" ${st}/><path d="M52 86 L36 44 L84 82 M248 86 L264 44 L216 82" fill="${d}" ${st}/>${eye(108, 128, 20, 1)}${eye(192, 128, 20, -1)}${mouth(150, 154, 34)}`,
    3: `<path d="M52 40 L104 30 L150 98 L196 30 L248 40 L188 134 L252 232 L198 240 L150 170 L102 240 L48 232 L112 134 Z" fill="${c}" ${st}/>${eye(126, 118, 18, 1)}${eye(174, 118, 18, -1)}${mouth(150, 148, 20)}`,
    4: `<path d="M150 22 L236 60 L268 146 L222 224 L128 240 L50 196 L34 104 L82 42 Z" fill="${c}" ${st}/><path d="M150 22 L150 76 M268 146 L216 144 M128 240 L136 194 M34 104 L84 118" stroke="${d}" stroke-width="7" stroke-linecap="round"/>${eye(112, 122, 22, 1)}${eye(184, 118, 22, -1)}${mouth(148, 164, 34)}`,
    5: `<path d="M18 142 L52 124 L92 214 L128 40 L282 40 L282 74 L156 74 L110 250 L82 250 L42 166 L26 174 Z" fill="${c}" ${st}/><path d="M168 96 h96 v78 a22 22 0 0 1 -22 22 h-52 a22 22 0 0 1 -22 -22 Z" fill="${d}" ${st}/>${eye(196, 132, 17, 1)}${eye(238, 132, 17, -1)}${mouth(217, 162, 20)}`,
    6: `<path d="M14 168 C44 40 84 40 112 140 S174 262 204 128 S252 50 262 96" fill="none" stroke="${K}" stroke-width="56" stroke-linecap="round"/><path d="M14 168 C44 40 84 40 112 140 S174 262 204 128 S252 50 262 96" fill="none" stroke="${c}" stroke-width="44" stroke-linecap="round"/><circle cx="246" cy="86" r="42" fill="${c}" ${st}/>${eye(232, 78, 14, 1)}${eye(264, 78, 14, -1)}${mouth(249, 100, 17)}`,
    7: `<g ${st}><path d="M84 92 L34 66 M76 136 L20 136 M84 180 L34 208 M216 92 L266 66 M224 136 L280 136 M216 180 L266 208" fill="none" stroke-width="11" stroke-linecap="round"/><path d="M122 56 L104 22 M178 56 L196 22" fill="none" stroke-width="8" stroke-linecap="round"/><rect x="76" y="54" width="148" height="184" rx="58" fill="${c}"/><path d="M150 122 V238 M78 122 H222" fill="none"/></g><g fill="${d}"><circle cx="112" cy="162" r="11"/><circle cx="188" cy="162" r="11"/><circle cx="118" cy="202" r="8"/><circle cx="182" cy="202" r="8"/></g>${eye(122, 90, 18, 1)}${eye(178, 90, 18, -1)}`,
    8: `<rect x="58" y="34" width="184" height="212" rx="16" fill="#fffdf7" ${st}/><rect x="112" y="16" width="76" height="34" rx="10" fill="${c}" ${st}/><g stroke="${c}" stroke-width="7" stroke-linecap="round"><path d="M84 184 h22 M120 184 h94 M84 206 h22 M120 206 h72 M84 228 h22 M120 228 h84"/></g><path d="M58 128 L14 104 L26 88 M242 128 L286 104 L274 88" fill="none" ${st} stroke-linecap="round"/>${eye(116, 98, 21, 1)}${eye(184, 98, 21, -1)}${mouth(150, 134, 32)}` };
    return `<svg viewBox="0 0 300 270" class="bossart" aria-hidden="true">${A[n]}</svg>`; };
})();
