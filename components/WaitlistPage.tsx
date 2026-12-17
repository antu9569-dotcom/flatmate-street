'use client';

import { useEffect, useRef, useState } from 'react';

const CITIES = [
  { key: 'mumbai', label: 'Mumbai' },
  { key: 'delhi', label: 'Delhi' },
  { key: 'bengaluru', label: 'Bengaluru' },
  { key: 'jaipur', label: 'Jaipur' },
];

export default function WaitlistPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const steamRef = useRef<HTMLCanvasElement>(null);
  const [city, setCity] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [err, setErr] = useState('');
  const [emailed, setEmailed] = useState(false);

  /* ── draw the chai stall scene (public/chai-scene.js: detailed ladies, steam, pixel banners) ── */
  useEffect(() => {
    let stop: (() => void) | undefined;
    const run = () => {
      const w = window as unknown as { drawChaiScene?: (a: HTMLCanvasElement, b: HTMLCanvasElement) => () => void };
      if (w.drawChaiScene && canvasRef.current && steamRef.current) stop = w.drawChaiScene(canvasRef.current, steamRef.current);
    };
    const existing = document.querySelector<HTMLScriptElement>('script[data-chai-scene]');
    if (existing && (window as any).drawChaiScene) run();
    else {
      const sc = existing || Object.assign(document.createElement('script'), { src: '/chai-scene.js?v=4' });
      sc.dataset.chaiScene = '1';
      sc.addEventListener('load', run);
      if (!existing) document.body.appendChild(sc);
    }
    return () => stop?.();
  }, []);

  /* ── advance the banners as each scroll step comes into view (mobile-friendly) ── */
  useEffect(() => {
    (window as any).chaiStep = 0;
    const steps = Array.from(document.querySelectorAll<HTMLElement>('.wl-step'));
    if (!steps.length) return;
    const io = new IntersectionObserver((ents) => {
      let max = (window as any).chaiStep || 0;
      for (const e of ents) {
        const n = Number(e.target.getAttribute('data-step') || 0);
        if (e.isIntersecting && n > max) max = n;
      }
      (window as any).chaiStep = max;
    }, { rootMargin: '0px 0px -40% 0px', threshold: 0.2 });
    steps.forEach(s => io.observe(s));
    return () => { io.disconnect(); (window as any).chaiStep = undefined; };
  }, []);

  /* ── form submission ── */
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { setErr('Please tell us your name.'); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) { setErr('Please check your email address.'); return; }
    if (!city) { setErr('Please pick your city.'); return; }
    setStatus('loading'); setErr('');
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim().toLowerCase(), city }),
      });
      const out = await res.json().catch(() => ({}));
      if (out.status === 'already') { setErr("You're already on the list! 🎉"); setStatus('done'); return; }
      if (!res.ok) throw new Error(out.error || `HTTP ${res.status}`);
      setEmailed(!!out.emailed);
      setStatus('done');
    } catch (ex) {
      console.error('waitlist insert failed', ex);
      setErr("We couldn't save that just now. Please check your connection and try again.");
      setStatus('error');
    }
  }

  return (
    <div className="wl-root">
      <nav className="wl-nav">
        <div className="wl-logo"><svg className="wl-sun" viewBox="0 0 11 11" width="22" height="22" shapeRendering="crispEdges" aria-hidden="true"><g fill="#FF7A1A"><rect x="5" y="0" width="1" height="2" /><rect x="5" y="9" width="1" height="2" /><rect x="0" y="5" width="2" height="1" /><rect x="9" y="5" width="2" height="1" /><rect x="2" y="2" width="1" height="1" /><rect x="8" y="2" width="1" height="1" /><rect x="2" y="8" width="1" height="1" /><rect x="8" y="8" width="1" height="1" /></g><g fill="#F4A300"><rect x="4" y="3" width="3" height="5" /><rect x="3" y="4" width="5" height="3" /></g><rect x="4" y="4" width="1" height="1" fill="#FFE27A" /></svg>gharwali</div>
        <a href="/join" className="wl-join-btn">sign in →</a>
      </nav>

      <div className="wl-hero">
        <h1 className="wl-cook">something&apos;s cooking</h1>
        <p className="wl-sub">Gharwali helps women in India find flatmates who live the way they do.</p>
      </div>

      <div className="wl-stage">
        <div className="wl-sticky">
          <div className="wl-scene">
            <canvas ref={canvasRef} className="wl-canvas" />
            <canvas ref={steamRef} className="wl-steam" />
          </div>
        </div>
        <section className="wl-step" data-step="1" aria-label="new in town?"><span className="wl-hint">scroll ↓</span></section>
        <section className="wl-step" data-step="2" aria-label="not anymore"><span className="wl-hint">keep scrolling ↓</span></section>
        <section className="wl-step" data-step="3" aria-label="found my people"><span className="wl-hint">almost there ↓</span></section>
      </div>

      <div id="wl-form" className="wl-thanks">
        <h2>Get early access</h2>
        <p>Sign in with your email, do a quick live selfie and make your profile now. We check every profile by hand, so you are approved and ready the day we launch.</p>
        <a href="/join" className="wl-submit" style={{ display: 'inline-block', marginTop: 20, textDecoration: 'none' }}>Sign up / Sign in →</a>
      </div>

      <style>{`
        .wl-root{background:#FFFDF7;min-height:100vh;font-family:'Anek Latin',sans-serif;color:#2A1630}
        .wl-nav{position:fixed;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;padding:14px 24px;z-index:10;background:#FFFDF7}
        .wl-logo{display:flex;align-items:center;gap:8px;font-family:'Pixelify Sans';font-size:22px;font-weight:700;background:#FFF6E4;border:3px solid #2A1630;box-shadow:3px 3px 0 #2A1630;padding:3px 10px 3px 6px}
        .wl-sun{flex-shrink:0;display:block}
        .wl-join-btn{font-weight:800;font-size:15px;background:#C8175D;color:#fff;border:3px solid #2A1630;box-shadow:3px 3px 0 #2A1630;padding:8px 14px 6px;text-decoration:none}
        .wl-hero{text-align:center;padding:120px 24px 0;max-width:800px;margin:0 auto}
        .wl-cook{display:inline-block;font-family:'Pixelify Sans',monospace;font-weight:700;font-size:clamp(34px,5vw,60px);line-height:1.05;background:#F4A300;border:4px solid #2A1630;box-shadow:6px 6px 0 #2A1630;padding:6px 20px 8px;margin:0 0 22px}
                .wl-sub{font-weight:500;font-size:18px;color:#5A4560;margin:0}
        .wl-hero{position:relative;z-index:2}
        .wl-stage{position:relative;margin-top:calc(-0.22 * min(100vw,1444px))}
        .wl-sticky{position:sticky;top:0;height:100vh;display:flex;align-items:center;justify-content:center}
        .wl-scene{position:relative;width:100%;max-width:1444px;margin:0 auto}
        .wl-canvas{width:100%;height:auto;display:block;image-rendering:pixelated}
        .wl-steam{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
        .wl-step{height:100vh;position:relative;display:flex;align-items:flex-end;justify-content:center;padding-bottom:4vh;pointer-events:none}
        .wl-hint{font-family:'Anek Latin',Arial,sans-serif;font-weight:700;font-size:14px;letter-spacing:.06em;background:#2A1630;color:#fff;padding:6px 14px;animation:wlbob 1.6s ease-in-out infinite}
        .wl-step[data-step="3"] .wl-hint{display:none}
        @keyframes wlbob{0%,100%{transform:translateY(0)}50%{transform:translateY(5px)}}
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
        @media(max-width:700px){.wl-hero{padding-top:90px}.wl-stage{margin-top:0}.wl-sticky{overflow:hidden}.wl-scene{width:150vw;max-width:none;margin:0;flex-shrink:0}}
      `}</style>
    </div>
  );
}
