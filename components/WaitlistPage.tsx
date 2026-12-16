'use client';

import { useEffect, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const CITIES = [
  { key: 'mumbai', label: 'Mumbai' },
  { key: 'delhi', label: 'Delhi' },
  { key: 'bengaluru', label: 'Bengaluru' },
  { key: 'jaipur', label: 'Jaipur' },
];

export default function WaitlistPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const steamRef = useRef<HTMLCanvasElement>(null);
  const bubLRef = useRef<HTMLDivElement>(null);
  const bubRRef = useRef<HTMLDivElement>(null);
  const [city, setCity] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [err, setErr] = useState('');

  /* ── draw the chai stall scene ── */
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const c = cv.getContext('2d')!;

    // canvas world: 190 × 114 pixels, rendered at S=7.6 → 1444 × 866
    const S = 7.6, VW = 190, WH = 114;
    cv.width = VW * S; cv.height = WH * S;
    c.setTransform(S, 0, 0, S, 0, 0);
    (c as any).imageSmoothingEnabled = false;

    const INK = '#2A1630';
    const GR = 104, CX = 95;

    const R = (x: number, y: number, w: number, h: number, col: string) => {
      c.fillStyle = col; c.fillRect(x, y, w, h);
    };
    const O = (x: number, y: number, w: number, h: number, col: string) => {
      R(x - .5, y - .5, w + 1, h + 1, INK); R(x, y, w, h, col);
    };
    const circ = (cx: number, cy: number, r: number, col: string) => {
      for (let y = -r; y <= r; y += .5) {
        const w = Math.sqrt(Math.max(0, r * r - y * y));
        R(cx - w, cy + y, w * 2, .5, col);
      }
    };
    const disc = (cx: number, cy: number, r: number, col: string) => {
      circ(cx, cy, r + .6, INK); circ(cx, cy, r, col);
    };

    // ─── FONT (3×5) ───
    const FONT: Record<string, string[]> = {
      'A': ['010', '101', '111', '101', '101'],
      'B': ['110', '101', '110', '101', '110'],
      'C': ['011', '100', '100', '100', '011'],
      'D': ['110', '101', '101', '101', '110'],
      'E': ['111', '100', '110', '100', '111'],
      'F': ['111', '100', '110', '100', '100'],
      'G': ['011', '100', '101', '101', '011'],
      'H': ['101', '101', '111', '101', '101'],
      'I': ['111', '010', '010', '010', '111'],
      'J': ['111', '001', '001', '101', '010'],
      'K': ['101', '101', '110', '101', '101'],
      'L': ['100', '100', '100', '100', '111'],
      'M': ['101', '111', '111', '101', '101'],
      'N': ['101', '111', '111', '111', '101'],
      'O': ['010', '101', '101', '101', '010'],
      'P': ['110', '101', '110', '100', '100'],
      'Q': ['010', '101', '101', '110', '011'],
      'R': ['110', '101', '110', '101', '101'],
      'S': ['011', '100', '010', '001', '110'],
      'T': ['111', '010', '010', '010', '010'],
      'U': ['101', '101', '101', '101', '010'],
      'V': ['101', '101', '101', '010', '010'],
      'W': ['101', '101', '111', '111', '101'],
      'X': ['101', '010', '010', '010', '101'],
      'Y': ['101', '010', '010', '010', '010'],
      'Z': ['111', '001', '010', '100', '111'],
      '-': ['000', '000', '111', '000', '000'],
      '!': ['010', '010', '010', '000', '010'],
      '?': ['110', '001', '010', '000', '010'],
      "'": ['010', '010', '000', '000', '000'],
      '.': ['000', '000', '000', '000', '010'],
      '1': ['010', '110', '010', '010', '111'],
      '6': ['011', '100', '110', '101', '011'],
      '8': ['010', '101', '010', '101', '010'],
    };
    const kTxt = (x: number, y: number, s: string, col: string) => {
      c.fillStyle = col;
      for (const ch of s) {
        if (ch === ' ') { x += 2; continue; }
        const g = FONT[ch]; if (!g) { x += 4; continue; }
        g.forEach((row, j) => [...row].forEach((v, i) => {
          if (v === '1') c.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1);
        }));
        x += 4;
      }
    };
    const kTw = (s: string) => [...s].reduce((a, ch) => a + (ch === ' ' ? 2 : 4), 0) - 1;

    // ─── SPRITE HELPERS (from building.js) ───
    const kSpr = (x: number, y: number, rows: string[], pal: Record<string, string>, flip = false) => {
      x = Math.round(x * 4) / 4; y = Math.round(y * 4) / 4;
      rows.forEach((row, j) => {
        const r = flip ? [...row].reverse() : [...row];
        let i = 0;
        while (i < r.length) {
          const ch = r[i];
          if (ch === '.' || !pal[ch]) { i++; continue; }
          let k = i; while (k < r.length && r[k] === ch) k++;
          c.fillStyle = pal[ch]; c.fillRect(x + i, y + j, k - i, 1); i = k;
        }
      });
    };

    // ─── BODY SPRITES ───
    const BODY: Record<string, string[]> = {
      woman: ['.hhh.', 'hsssh', '.sss.', 'kdddk', 'kkkkk', 'kkkkk', '.kkk.', '.kkk.', '.kkk.', '.kkk.', '.kkk.', '.kkk.'],
      sari: ['.hhh.', 'hsssh', '.sss.', 'bdddb', 'bbbbb', 'bwwwb', '.www.', '.www.', '.www.', '.www.', '.www.', '.www.'],
      worker: ['.hhh.', 'hsssh', '.sss.', 'kwwwk', 'kwwwk', 'kwwwk', '.www.', '.www.', '.www.', '.www.', '.www.', '.www.'],
    };
    const LEGS: Record<string, string[][]> = {
      pants: [['.lll.', 'llll.', '.l.ll', '.l.ll'], ['.lll.', 'lllll', '.l.ll', '.l.fl']],
      skirt: [['.bbb.', 'bbbbb', 'bbbbb', '.b.b.'], ['.bbb.', 'bbbbb', 'bbbbb', '.b.b.']],
    };

    // ─── TREE ───
    const tree = (x: number, flowers: boolean) => {
      O(x - 1.5, GR - 30, 3, 30, '#7A4A2A'); R(x - 1, GR - 30, 1, 30, '#9A6238');
      R(x - 4, GR - 14, 3, 1.5, '#7A4A2A'); R(x + 1.5, GR - 20, 3, 1.5, '#7A4A2A');
      const blobs: [number, number, number][] = [[0, -38, 11], [-9, -33, 8], [9, -33, 8], [-5, -44, 7], [6, -44, 7], [0, -28, 8]];
      blobs.forEach(([dx, dy, r]) => circ(x + dx, GR + dy, r + .7, INK));
      blobs.forEach(([dx, dy, r]) => circ(x + dx, GR + dy, r, '#2E8B57'));
      blobs.forEach(([dx, dy, r]) => circ(x + dx - 1.5, GR + dy - 1.5, r * .6, '#3BB273'));
      for (let i = 0; i < 18; i++) {
        const a = i * 2.4, rr = 4 + (i * 7) % 9;
        R(x + Math.cos(a) * rr, GR - 37 + Math.sin(a) * rr * .8, 1.2, 1.2, flowers && i % 2 ? '#E8402D' : '#5ED18A');
      }
      O(x - 5, GR - 5, 10, 5, '#C2573A');
      for (let k = 0; k < 10; k += 2.5) R(x - 5 + k, GR - 3, 1.5, .5, '#E8E0D0');
    };

    // ─── LAMP ───
    const lamp = (x: number, flip: boolean) => {
      const d = flip ? -1 : 1;
      O(x - 1, GR - 46, 2, 46, '#1F4D3A'); O(x - 2.5, GR - 4, 5, 4, '#1F4D3A'); O(x - 2, GR - 26, 4, 1.5, '#2E6B52');
      for (let i = 0; i < 9; i++) R(x + d * i, GR - 46 - Math.sin(i / 8 * Math.PI) * 3, 1, 1.5, INK);
      const hx = x + d * 9;
      R(hx - .5, GR - 46, 1, 2, INK);
      O(hx - 3, GR - 44, 6, 1.5, '#1F4D3A'); O(hx - 2.5, GR - 42.5, 5, 6, '#FFE7A8'); R(hx - .5, GR - 42.5, 1, 6, '#FFF6D8'); O(hx - 1.5, GR - 36.5, 3, 1, '#1F4D3A');
      c.fillStyle = 'rgba(255,226,140,.18)'; c.beginPath(); c.moveTo(hx - 2.5, GR - 36); c.lineTo(hx + 2.5, GR - 36); c.lineTo(hx + 12, GR); c.lineTo(hx - 12, GR); c.fill();
    };

    // ─── CHAI STALL ───
    const stall = (x0: number) => {
      const W = 84, top = GR - 74;
      O(x0 + 2, top + 8, 2, 58, '#8A5A2A'); O(x0 + W - 4, top + 8, 2, 58, '#8A5A2A');
      R(x0 - 2.5, top + 5.5, W + 5, 7, INK);
      for (let i = 0; i < W + 4; i += 4) R(x0 - 2 + i, top + 6, 4, 6, (i / 4) % 2 ? '#FFF6E4' : '#C8175D');
      for (let i = 0; i < W + 4; i += 4) { circ(x0 + i, top + 12.5, 2.2, INK); circ(x0 + i, top + 12.3, 1.7, (i / 4) % 2 ? '#FFF6E4' : '#C8175D'); }
      // CHAI board
      O(x0 + W / 2 - 16, top - 6, 32, 11, '#C8175D'); R(x0 + W / 2 - 15, top - 5, 30, 1, '#E8407A');
      kTxt(x0 + W / 2 - kTw('CHAI') / 2 - .5, top - 3.5, 'CHAI', '#FFF6C8');
      // garland
      for (let i = 0; i < W - 6; i += 2.2) circ(x0 + 4 + i, top + 16 + Math.sin(i * .25) * 1.2, 1, i % 4.4 < 2.2 ? '#F4A300' : '#FF7A1A');
      // packets + bananas
      for (let k = 0; k < 6; k++) { const px = x0 + 44 + k * 5; R(px + 1.5, top + 17, .5, 3, INK); O(px, top + 20, 4, 6, ['#E8402D', '#F4C430', '#2E86DE', '#3BB273', '#E8402D', '#9B5DE5'][k]); R(px + 1, top + 21, 2, 1, '#fff'); }
      R(x0 + 77, top + 17, .5, 3, INK);
      for (let k = 0; k < 4; k++) O(x0 + 74.5 + k * 1.6, top + 20 + Math.abs(k - 1.5) * .6, 1.4, 6, '#F7D547');
      R(x0 + 75, top + 19.5, 6, 1, '#6B8E23');
      // menu board
      O(x0 - 9, top + 22, 11, 20, '#1F3A2E'); R(x0 - 8, top + 23, 9, .6, '#F4A300');
      ([['#C8813A', '#F6E7C8'], ['#B5651D', '#F4C430'], ['#8FBF5A', '#E6F2C8']] as [string, string][]).forEach(([a], i) => {
        O(x0 - 6.5, top + 26 + i * 5.5, 2.5, 3, a); R(x0 - 6.5, top + 26 + i * 5.5, 2.5, .7, '#FFF6E4');
        for (let j = 0; j < 3; j++) R(x0 - 3 + j * 1.4, top + 27 + i * 5.5, 1, .6, '#FFF6E4');
      });
      // back panel
      R(x0 + 4, top + 17, W - 8, 39, '#FBEFD5');
      // counter
      O(x0 - 3, GR - 34, W + 6, 2.5, '#C9CFD6'); R(x0 - 3, GR - 34, W + 6, .6, '#FFFFFF');
      const cy = GR - 34;
      // stove
      O(x0 + 3, cy - 4, 18, 4, '#3A3A40'); R(x0 + 4, cy - 3, 16, .6, '#55555F');
      for (let k = 0; k < 4; k++) { O(x0 + 5 + k * 4, cy - 5.5, 2, 1.2, '#5BB8FF'); R(x0 + 5.5 + k * 4, cy - 6.2, 1, .8, '#BFE6FF'); }
      // brass kettle
      circ(x0 + 12, cy - 12, 7.6, INK); circ(x0 + 12, cy - 12, 7, '#E0A93A'); R(x0 + 5, cy - 12, 14, 6.5, '#E0A93A'); R(x0 + 5, cy - 9, 14, 1, '#B9822A');
      circ(x0 + 9, cy - 15, 2.5, '#F7D27A'); O(x0 + 9, cy - 20.5, 6, 1.5, '#B9822A'); O(x0 + 11, cy - 22, 2, 1.5, INK);
      for (let i = 0; i < 7; i++) O(x0 + 19 + i * 1.1, cy - 9 - i * 1.1, 1.4, 1.4, '#E0A93A');
      [[27, -19], [28, -22], [27, -25], [29, -28]].forEach(([dx, dy]) => circ(x0 + dx, cy + dy, 1.0, 'rgba(150,150,170,.35)'));
      // patila
      O(x0 + 24, cy - 7, 11, 7, '#AEB5BE'); R(x0 + 24, cy - 7, 11, 1.2, '#B9722E'); O(x0 + 33, cy - 13, 1, 7, '#8A9098'); O(x0 + 32, cy - 14, 3, 1.5, '#8A9098');
      // jars
      const jar = (x: number, lid: string, fill: (x: number) => void) => {
        O(x, cy - 13, 9, 13, '#DFF1F6'); O(x - .5, cy - 15, 10, 2, lid); R(x + 1, cy - 12, 1, 11, '#FFFFFF'); fill(x);
      };
      jar(x0 + 38, '#0B5D5E', x => { for (let j = 0; j < 4; j++) O(x + 2.5, cy - 11 + j * 2.8, 5, 1.8, '#D9A55B'); });
      jar(x0 + 50, '#C8175D', x => { for (let j = 0; j < 5; j++) O(x + 2, cy - 11.5 + j * 2.2, 5.5, 1.4, '#F4C430'); });
      jar(x0 + 62, '#2E86DE', x => {
        const cs = ['#E8402D', '#3BB273', '#F4A300', '#9B5DE5'];
        for (let j = 0; j < 8; j++) disc(x + 3 + (j % 2) * 3, cy - 10.5 + Math.floor(j / 2) * 2.6, .8, cs[j % 4]);
      });
      // chai glasses tray
      O(x0 + 72, cy - 1.5, 11, 1.5, '#AEB5BE');
      for (let k = 0; k < 4; k++) { const gx = x0 + 72.5 + k * 2.6; O(gx, cy - 5.5, 2, 4, '#C8813A'); R(gx, cy - 5.5, 2, .8, '#F2E0C0'); R(gx + .4, cy - 4.6, .4, 3, '#E8A860'); }
      // cart body
      O(x0, GR - 31.5, W, 19, '#0B5D5E'); R(x0, GR - 31.5, W, 2, '#F4A300'); R(x0, GR - 14.5, W, 2, '#F4A300');
      for (let k = 0; k < 12; k++) { const px = x0 + 5 + k * 6.5; O(px, GR - 26, 3, 3, k % 2 ? '#C8175D' : '#F4A300'); R(px + 1, GR - 25, 1, 1, '#FFF6E4'); }
      for (let k = 0; k < W; k += 3) R(x0 + k, GR - 20, 1.5, .8, k % 6 ? '#FFF6E4' : '#C8175D');
      // wheels
      [x0 + 16, x0 + W - 16].forEach(wx => {
        disc(wx, GR - 7, 7, '#8A5A2A'); circ(wx, GR - 7, 5.5, '#C98A4A');
        for (let a = 0; a < 8; a++) { const t = a * Math.PI / 4; for (let r = 1; r < 5.5; r += .5) R(wx + Math.cos(t) * r - .25, GR - 7 + Math.sin(t) * r - .25, .6, .6, '#6E4422'); }
        disc(wx, GR - 7, 1.2, '#F4A300');
      });
      O(x0 + W, GR - 27, 9, 1.5, '#8A5A2A'); O(x0 + W + 8, GR - 29, 1.5, 5, '#8A5A2A');
      // gas cylinder + bucket
      O(x0 + 32, GR - 12, 8, 12, '#D63A2E'); O(x0 + 34, GR - 14, 4, 2, '#AEB5BE'); R(x0 + 33, GR - 10, 1, 8, '#F06A5A'); R(x0 + 32, GR - 6, 8, .6, '#8A1E16');
      O(x0 + 44, GR - 7, 7, 7, '#2E86DE'); R(x0 + 44, GR - 7, 7, 1, '#5BB0F5');
    };

    // ─── LADIES (simplified from lady.js) ───
    const WPx = (h: string, s: string, k: string, o: Partial<Record<string, string>> = {}) =>
      Object.assign({ h, s, k, f: '#1E1E1E', l: '#2E3B55', d: '#fff', w: '#fff', b: '#2A1630' }, o);

    const woman = (x: number, t: keyof typeof BODY, pal: Record<string, string>, flip = false, cup = false) => {
      const y = GR - 16;
      kSpr(x, y, BODY[t], pal, flip);
      kSpr(x, y + 12, LEGS[t === 'sari' ? 'skirt' : 'pants'][0], pal, flip);
      if (cup) {
        const gx = flip ? x - 2 : x + 8;
        O(gx, y + 6.5, 2, 3, '#C8813A'); R(gx, y + 6.5, 2, .7, '#F2E0C0'); R(gx + .4, y + 7.2, .4, 2, '#E8A860');
        circ(gx + 1, y + 4.5, .6, 'rgba(150,150,170,.4)');
      }
    };

    // ─── GROUND ───
    R(0, GR, VW, 1, INK); R(0, GR + 1, VW, 5, '#E6DCCB');
    for (let x = 0; x < VW; x += 10) R(x, GR + 1, .5, 5, '#CFC3AE');
    for (let x = 0; x < VW; x += 6) { R(x, GR + 6, 3, 2, '#F4C430'); R(x + 3, GR + 6, 3, 2, INK); }
    const g = c.createLinearGradient(0, 0, VW, 0);
    g.addColorStop(0, '#FFFDF7'); g.addColorStop(.12, 'rgba(255,253,247,0)'); g.addColorStop(.88, 'rgba(255,253,247,0)'); g.addColorStop(1, '#FFFDF7');
    c.fillStyle = g; c.fillRect(0, GR - 1, VW, 12);

    // ─── SCENE ───
    tree(CX - 75, false); lamp(CX - 56, false);
    tree(CX + 75, true); lamp(CX + 56, true);

    const SX = CX - 4;
    stall(SX - 42);
    // didi vendor behind counter (simple sprite)
    kSpr(SX + 14, GR - 44, BODY.woman, WPx('#1A1210', '#8D5524', '#E8562A', { d: '#FFD23F' }), false);

    woman(CX - 49, 'woman', WPx('#1A1210', '#C68642', '#C8175D', { d: '#F4A300', l: '#2A1630' }), false, true);
    woman(CX - 38, 'sari', WPx('#1A1210', '#8D5524', '#0B5D5E', { b: '#F4A300' }), false, true);
    woman(CX + 28, 'worker', WPx('#1A1210', '#A86B3C', '#FFD23F', { w: '#fff', b: '#C8175D' }), true, true);
    woman(CX + 40, 'woman', WPx('#3A2214', '#E0AC69', '#9B5DE5', { d: '#F4A300', l: '#fff' }), true, true);

    // ── meaningful animation: rising chai steam + the conversation ──
    const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const x0 = SX - 42, cy2 = GR - 34;
    let raf = 0; let convoTimer: ReturnType<typeof setInterval> | undefined;
    const sv = steamRef.current;
    if (sv) {
      sv.width = VW * S; sv.height = WH * S;
      const mc = sv.getContext('2d')!;
      mc.setTransform(S, 0, 0, S, 0, 0); (mc as any).imageSmoothingEnabled = false;
      const SRC = [
        { x: x0 + 28, y: cy2 - 24, r: 1.1, rate: .10 },
        { x: x0 + 30, y: cy2 - 15, r: .8, rate: .05 },
        { x: x0 + 73, y: cy2 - 7, r: .5, rate: .04 },
        { x: x0 + 75.6, y: cy2 - 7, r: .5, rate: .04 },
        { x: x0 + 78.2, y: cy2 - 7, r: .5, rate: .04 },
        { x: x0 + 80.8, y: cy2 - 7, r: .5, rate: .04 },
      ];
      let puffs: { x: number; y: number; r0: number; life: number; max: number; ph: number; sp: number }[] = [];
      const step = () => {
        mc.clearRect(0, 0, VW, WH);
        for (const s of SRC) if (Math.random() < s.rate && puffs.length < 70)
          puffs.push({ x: s.x + (Math.random() - .5), y: s.y, r0: s.r, life: 0, max: 36 + Math.random() * 24, ph: Math.random() * 6.28, sp: .18 + Math.random() * .12 });
        for (const p of puffs) { p.life++; p.y -= p.sp; }
        puffs = puffs.filter(p => p.life < p.max);
        for (const p of puffs) {
          const t = p.life / p.max;
          const a = (t < .25 ? t / .25 : 1 - (t - .25) / .75) * .30;
          const r = p.r0 + t * 2.6;
          const wob = Math.sin(p.ph + t * 5) * (.8 + t * 1.6);
          mc.fillStyle = `rgba(150,150,165,${a.toFixed(3)})`;
          mc.beginPath(); mc.arc(p.x + wob, p.y, r, 0, 6.283); mc.fill();
        }
        raf = requestAnimationFrame(step);
      };
      if (!RM) raf = requestAnimationFrame(step);
    }
    const bL = bubLRef.current, bR = bubRRef.current;
    const play = () => {
      if (!bL || !bR) return;
      bL.classList.remove('show'); bR.classList.remove('show');
      setTimeout(() => bL.classList.add('show'), 350);
      setTimeout(() => bR.classList.add('show'), 1250);
    };
    if (RM) { bL?.classList.add('show'); bR?.classList.add('show'); }
    else { play(); convoTimer = setInterval(play, 6500); }
    return () => { cancelAnimationFrame(raf); if (convoTimer) clearInterval(convoTimer); };
  }, []);

  /* ── form submission ── */
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!city) { setErr('Please pick your city.'); return; }
    setStatus('loading'); setErr('');
    try {
      const sb = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      );
      const { error } = await sb.from('early_waitlist').insert({ name: name.trim(), email: email.trim().toLowerCase(), city });
      if (error) {
        if (error.code === '23505') { setErr("You're already on the list! 🎉"); setStatus('done'); return; }
        throw error;
      }
      setStatus('done');
    } catch (ex: any) {
      setErr(ex?.message ?? 'Something went wrong. Try again.');
      setStatus('error');
    }
  }

  return (
    <div className="wl-root">
      <nav className="wl-nav">
        <div className="wl-logo"><span className="wl-dot" />gharwali</div>
        {status !== 'done' && (
          <a href="#wl-form" className="wl-join-btn">join the waitlist →</a>
        )}
      </nav>

      <div className="wl-hero">
        <span className="wl-kicker">something&apos;s cooking</span>
        <h1 className="wl-h1">it all starts <em>over chai.</em></h1>
        <p className="wl-sub">Gharwali helps women in India find flatmates who live the way they do.</p>
      </div>

      <div className="wl-scene">
        <canvas ref={canvasRef} className="wl-canvas" />
        <canvas ref={steamRef} className="wl-steam" />
        <div ref={bubLRef} className="wl-bub wl-bub-l">UP AT 6 TOO?</div>
        <div ref={bubRRef} className="wl-bub wl-bub-r">ME TOO! <strong>FLATMATES?</strong></div>
        <div className="wl-scroll">scroll ↓</div>
      </div>

      {status === 'done' ? (
        <div id="wl-form" className="wl-thanks">
          <span className="wl-thanks-emoji">🧡</span>
          <h2>You&apos;re on the list!</h2>
          <p>We&apos;ll let you know as soon as matching opens in your city.</p>
        </div>
      ) : (
        <form id="wl-form" className="wl-form" onSubmit={submit}>
          <input
            className="wl-input"
            type="text"
            placeholder="your name"
            value={name}
            onChange={e => setName(e.target.value)}
            required minLength={1} maxLength={80}
          />
          <input
            className="wl-input"
            type="email"
            placeholder="your email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
          <div className="wl-cities">
            {CITIES.map(ct => (
              <button
                key={ct.key}
                type="button"
                className={`wl-city${city === ct.key ? ' wl-city-sel' : ''}`}
                onClick={() => setCity(ct.key)}
              >{ct.label}</button>
            ))}
          </div>
          {err && <p className="wl-err">{err}</p>}
          <button type="submit" className="wl-submit" disabled={status === 'loading'}>
            {status === 'loading' ? 'joining…' : 'join the waitlist →'}
          </button>
          <p className="wl-fine">Just your city for now. No spam, ever.</p>
        </form>
      )}

      <style>{`
        .wl-root{background:#FFFDF7;min-height:100vh;font-family:'Anek Latin',sans-serif;color:#2A1630}
        .wl-nav{position:fixed;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;padding:14px 24px;z-index:10;background:#FFFDF7}
        .wl-logo{display:flex;align-items:center;gap:8px;font-family:'Pixelify Sans';font-size:22px;font-weight:700;background:#FFF6E4;border:3px solid #2A1630;box-shadow:3px 3px 0 #2A1630;padding:3px 10px 3px 6px}
        .wl-dot{width:14px;height:14px;background:#F4A300;border:3px solid #C8175D;flex-shrink:0}
        .wl-join-btn{font-weight:800;font-size:15px;background:#C8175D;color:#fff;border:3px solid #2A1630;box-shadow:3px 3px 0 #2A1630;padding:8px 14px 6px;text-decoration:none}
        .wl-hero{text-align:center;padding:120px 24px 0;max-width:800px;margin:0 auto}
        .wl-kicker{display:inline-block;font-family:'Pixelify Sans';font-size:13px;font-weight:700;background:#F4A300;border:2px solid #2A1630;padding:2px 10px;margin-bottom:16px}
        .wl-h1{font-weight:800;font-size:clamp(36px,5vw,60px);line-height:1.1;letter-spacing:-.02em;margin:0 0 12px}
        .wl-h1 em{font-style:normal;color:#C8175D}
        .wl-sub{font-weight:500;font-size:18px;color:#5A4560;margin:0}
        .wl-scene{position:relative;margin:40px auto 0;max-width:1444px}
        .wl-canvas{width:100%;height:auto;display:block;image-rendering:pixelated}
        .wl-steam{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
        .wl-bub{position:absolute;font-family:'Pixelify Sans',monospace;font-weight:700;font-size:clamp(14px,1.9vw,30px);letter-spacing:.03em;line-height:1;background:#fff;border:3px solid #2A1630;box-shadow:5px 5px 0 #2A1630;padding:9px 16px 7px;white-space:nowrap;opacity:0;transform:translateY(8px);transition:opacity .2s steps(3),transform .2s steps(3)}
        .wl-bub.show{opacity:1;transform:translateY(0)}
        .wl-bub::after{content:'';position:absolute;bottom:-11px;width:13px;height:13px;background:#fff;border-right:3px solid #2A1630;border-bottom:3px solid #2A1630;transform:rotate(45deg)}
        .wl-bub-l{left:11%;top:46%;color:#2A1630}.wl-bub-l::after{left:34px}
        .wl-bub-r{right:11%;top:46%;color:#2A1630}.wl-bub-r::after{right:34px}
        .wl-bub-r strong{color:#C8175D}
        .wl-scroll{position:absolute;left:50%;bottom:4px;transform:translateX(-50%);font-family:'Pixelify Sans',monospace;font-weight:700;font-size:15px;background:#2A1630;color:#fff;padding:5px 14px 4px;animation:wlbob 1.6s ease-in-out infinite}
        @keyframes wlbob{0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(5px)}}
        .wl-form{max-width:440px;margin:60px auto 80px;padding:0 24px;display:flex;flex-direction:column;gap:14px}
        .wl-input{font:600 17px 'Anek Latin';border:3px solid #2A1630;box-shadow:3px 3px 0 #2A1630;padding:14px 16px;background:#fff;color:#2A1630;outline:none}
        .wl-input:focus{box-shadow:5px 5px 0 #C8175D}
        .wl-cities{display:flex;gap:8px;flex-wrap:wrap}
        .wl-city{font:700 15px 'Anek Latin';border:3px solid #2A1630;box-shadow:3px 3px 0 #2A1630;padding:8px 14px 6px;background:#fff;color:#2A1630;cursor:pointer;transition:none}
        .wl-city-sel{background:#C8175D;color:#fff;box-shadow:3px 3px 0 #2A1630}
        .wl-submit{font:800 17px 'Anek Latin';background:#2A1630;color:#fff;border:3px solid #2A1630;box-shadow:4px 4px 0 #C8175D;padding:14px 20px;cursor:pointer;letter-spacing:.02em}
        .wl-submit:hover{background:#C8175D;box-shadow:4px 4px 0 #2A1630}
        .wl-submit:disabled{opacity:.6;cursor:not-allowed}
        .wl-err{color:#C8175D;font-weight:600;font-size:14px;margin:0}
        .wl-fine{font-size:13px;color:#9A8AA6;text-align:center;margin:0}
        .wl-thanks{max-width:440px;margin:60px auto 80px;padding:40px 32px;text-align:center;border:3px solid #2A1630;box-shadow:5px 5px 0 #F4A300;background:#FFF6E4}
        .wl-thanks-emoji{font-size:48px;display:block;margin-bottom:16px}
        .wl-thanks h2{font-size:28px;font-weight:800;margin:0 0 10px}
        .wl-thanks p{color:#5A4560;font-size:16px;margin:0}
        @media(max-width:640px){.wl-bub{font-size:13px;padding:5px 9px 4px}.wl-hero{padding-top:90px}}
        @media(prefers-reduced-motion:reduce){.wl-scroll{animation:none}.wl-bub{opacity:1;transform:none;transition:none}}
      `}</style>
    </div>
  );
}
