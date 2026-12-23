/* PARVOZ — ovozlar (fayl yo'q, WebAudio bilan sintez qilinadi) */
(function () {
  'use strict';
  const KM = window.KM; let C = null, out = null;
  const ctx = () => { if (!C) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; C = new A(); out = C.createGain(); out.gain.value = 0.5; const cp = C.createDynamicsCompressor(); out.connect(cp); cp.connect(C.destination); } if (C.state === 'suspended') C.resume(); return C; };
  const tone = (f, t, d, v, type, f2) => { const o = C.createOscillator(), g = C.createGain(); o.type = type || 'sine'; const s = C.currentTime + t; o.frequency.setValueAtTime(f, s); if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + d); g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(v, s + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, s + d); o.connect(g); g.connect(out); o.start(s); o.stop(s + d + 0.03); };
  const noise = (t, d, v, f, f2) => { const n = Math.floor(C.sampleRate * d), b = C.createBuffer(1, n, C.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1; const s = C.createBufferSource(), g = C.createGain(), q = C.createBiquadFilter(); q.type = 'lowpass'; const w = C.currentTime + t; q.frequency.setValueAtTime(f, w); q.frequency.exponentialRampToValueAtTime(f2, w + d); g.gain.setValueAtTime(v, w); g.gain.exponentialRampToValueAtTime(0.0001, w + d); s.buffer = b; s.connect(q); q.connect(g); g.connect(out); s.start(w); };
  const SND = {
    tick: () => tone(880, 0, 0.05, 0.08, 'triangle'), key: () => tone(620, 0, 0.035, 0.05, 'triangle'),
    ok: () => { tone(587, 0, 0.16, 0.2, 'triangle'); tone(880, 0.09, 0.28, 0.22, 'triangle'); }, combo: () => { [587, 740, 880, 1175].forEach((f, i) => tone(f, i * 0.07, 0.24, 0.18, 'triangle')); },
    no: () => { tone(247, 0, 0.2, 0.15, 'sine'); tone(208, 0.12, 0.3, 0.13, 'sine'); }, hint: () => tone(660, 0, 0.3, 0.1, 'sine', 760),
    /* metro "stand clear" ohangiga o'xshash ikki nota */
    door: () => { tone(784, 0, 0.45, 0.17, 'sine'); tone(622, 0.36, 0.7, 0.17, 'sine'); }, launch: () => { noise(0, 1.5, 0.35, 300, 2200); tone(90, 0, 1.4, 0.25, 'sawtooth', 320); }, hit: () => { noise(0, 0.25, 0.4, 2600, 200); tone(180, 0, 0.22, 0.3, 'square', 60); }, hurt: () => { tone(160, 0, 0.35, 0.28, 'sawtooth', 70); }, boom: () => { noise(0, 1.2, 0.6, 1800, 60); [392, 523, 659, 784].forEach((f, i) => tone(f, 0.5 + i * 0.12, 0.5, 0.2, 'triangle')); },
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.1, 0.5, 0.18, 'triangle')), card: () => { noise(0, 0.12, 0.16, 5000, 900); tone(988, 0.1, 0.4, 0.15, 'sine', 1319); }, time: () => tone(440, 0, 0.09, 0.12, 'square'),
  };
  KM.au = (n) => { if (!KM.S || !KM.S.set.sound || !SND[n]) return; try { if (ctx()) SND[n](); } catch (e) { /* ovozsiz davom etadi */ } };
  /* inglizcha talaffuz (brauzerning o'zi) */
  KM.say = (t) => { try { if (!('speechSynthesis' in window)) return false; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = 0.88; const v = speechSynthesis.getVoices().find((x) => /en[-_]US/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.speak(u); return true; } catch (e) { return false; } };
})();
