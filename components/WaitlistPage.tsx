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
  const [already, setAlready] = useState(false);
  const [emailed, setEmailed] = useState(false);
  const [step, setStep] = useState(0);

  /* ── draw the chai stall scene (public/chai-scene.js: detailed ladies, steam, pixel banners) ── */
  useEffect(() => {
    let stop: (() => void) | undefined;
    const phone = window.matchMedia('(max-width:700px)');
    const run = () => {
      stop?.();
      const w = window as unknown as { drawChaiScene?: (a: HTMLCanvasElement, b: HTMLCanvasElement) => () => void };
      if (w.drawChaiScene && canvasRef.current && steamRef.current) stop = w.drawChaiScene(canvasRef.current, steamRef.current);
    };
    const existing = document.querySelector<HTMLScriptElement>('script[data-chai-scene]');
    if (existing && (window as any).drawChaiScene) run();
    else {
      const sc = existing || Object.assign(document.createElement('script'), { src: '/chai-scene.js?v=25' });
      sc.dataset.chaiScene = '1';
      sc.addEventListener('load', run);
      if (!existing) document.body.appendChild(sc);
    }
    phone.addEventListener('change', run);
    return () => {
      phone.removeEventListener('change', run);
      document.querySelector('script[data-chai-scene]')?.removeEventListener('load', run);
      stop?.();
    };
  }, []);

  /* ── advance the banners as each scroll step comes into view (mobile-friendly) ── */
  useEffect(() => {
    (window as any).chaiStep = 0;
    // The phone layout fits on one screen. Play on load and let scrolling advance it.
    const phone = window.matchMedia('(max-width:700px)');
    const reveal = (n: number) => {
      if (phone.matches) setStep(previous => Math.max(previous, n));
    };
    const advance = () => reveal(window.scrollY >= 80 ? 3 : window.scrollY >= 24 ? 2 : 1);
    const timers = [280, 1050, 1820].map((delay, i) => window.setTimeout(() => reveal(i + 1), delay));
    const resize = () => setStep(phone.matches ? 3 : (window as any).chaiStep);
    phone.addEventListener('change', resize);
    window.addEventListener('scroll', advance, { passive: true });
    const steps = Array.from(document.querySelectorAll<HTMLElement>('.wl-step'));

    const io = new IntersectionObserver((ents) => {
      let max = (window as any).chaiStep || 0;
      for (const e of ents) {
        const n = Number(e.target.getAttribute('data-step') || 0);
        if (e.isIntersecting && n > max) max = n;
      }
      (window as any).chaiStep = max;
      if (!phone.matches) setStep(max);
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
    steps.forEach(s => io.observe(s));
    return () => {
      timers.forEach(timer => window.clearTimeout(timer));
      window.removeEventListener('scroll', advance);
      phone.removeEventListener('change', resize);
      io.disconnect();
      (window as any).chaiStep = undefined;
    };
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
      if (!res.ok || !['saved', 'already'].includes(out.status)) throw new Error(out.error || `HTTP ${res.status}`);
      setAlready(out.status === 'already');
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
        <a href="#wl-form" className="wl-join-btn">Join the waitlist</a>
      </nav>

      <div className="wl-hero">
        <h1 className="wl-cook">something&apos;s cooking</h1>
        <p className="wl-sub">Gharwali helps women in India find flatmates who live the way they do.</p>
      </div>

      <div className="wl-stage">
        <div className="wl-sticky">
          <div className="wl-say" aria-hidden="true">
            <p className={'wl-b wl-b0' + (step >= 1 ? ' on' : '')}>NEW IN TOWN?</p>
            <p className={'wl-b wl-b1' + (step >= 2 ? ' on' : '')}>NOT ANYMORE...</p>
            <p className={'wl-b wl-b2' + (step >= 3 ? ' on' : '')}>...FOUND MY PEOPLE.</p>
          </div>
          <div className="wl-crop">
            <div className="wl-scene">
              <canvas ref={canvasRef} className="wl-canvas" />
              <canvas ref={steamRef} className="wl-steam" />
            </div>
          </div>
          <span className="wl-hint" style={{ visibility: step >= 3 ? 'hidden' : 'visible' }}>{step === 0 ? 'scroll ↓' : step === 1 ? 'keep scrolling ↓' : 'almost there ↓'}</span>
        </div>
        <section className="wl-step" data-step="1" aria-label="new in town?" />
        <section className="wl-step" data-step="2" aria-label="not anymore" />
        <section className="wl-step" data-step="3" aria-label="found my people" />
      </div>

      <section id="wl-form" className="wl-thanks" aria-labelledby="wl-title">
        <div role="status">
          {status === 'done' && <>
            <h2 id="wl-title">{already ? 'You’re already on the list!' : 'You’re on the list!'}</h2>
            <p>{already ? 'We’ll email you when we launch in your original city.' :
              <>We’ll email you when Gharwali opens in {CITIES.find(c => c.key === city)?.label}.
                {emailed && ' We’ve sent you a confirmation email too.'}</>}</p>
          </>}
        </div>
        {status !== 'done' && <>
          <h2 id="wl-title">Join the waitlist</h2>
          <p>We’ll email you when Gharwali opens in your city.</p>
          <form onSubmit={submit}>
            <fieldset className="wl-form" disabled={status === 'loading'}>
              <label>Your name
                <input className="wl-input" name="name" autoComplete="name" required maxLength={80}
                  value={name} onChange={e => setName(e.target.value)} />
              </label>
              <label>Email address
                <input className="wl-input" name="email" type="email" autoComplete="email" required maxLength={254}
                  value={email} onChange={e => setEmail(e.target.value)} />
              </label>
              <fieldset>
                <legend>Your city</legend>
                <div className="wl-cities">
                  {CITIES.map(c => <label key={c.key}>
                    <input type="radio" name="city" required value={c.key} checked={city === c.key}
                      onChange={() => setCity(c.key)} />
                    <span className="wl-city">{c.label}</span>
                  </label>)}
                </div>
              </fieldset>
              {err && <div role="alert" className="wl-err">{err}</div>}
              <button className="wl-submit" disabled={status === 'loading'}>
                {status === 'loading' ? 'Joining…' : 'Join the waitlist'}
              </button>
            </fieldset>
          </form>
        </>}
      </section>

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
        .wl-stage{position:relative;margin-top:-34vh}
        .wl-sticky{position:sticky;top:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding-top:64px;box-sizing:border-box;overflow:hidden}
        .wl-scene{position:relative;width:100%;max-width:min(1444px,calc((100vh - 140px) * 1.6667));margin:0 auto;flex-shrink:0}
        .wl-canvas{width:100%;height:auto;display:block;image-rendering:pixelated}
        .wl-steam{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
        .wl-step{height:42vh;pointer-events:none}.wl-step[data-step="3"]{height:80vh}
        .wl-hint{font-family:'Anek Latin',Arial,sans-serif;font-weight:700;font-size:14px;letter-spacing:.06em;background:#2A1630;color:#fff;padding:6px 14px;animation:wlbob 1.6s ease-in-out infinite}
        @keyframes wlbob{0%,100%{transform:translateY(0)}50%{transform:translateY(5px)}}
        .wl-root{display:flow-root;padding-bottom:60px}
        .wl-thanks{scroll-margin-top:90px;width:calc(100% - 36px)}
        .wl-root fieldset,.wl-root legend{border:none;margin:0;padding:0}
        .wl-root .wl-form{margin-top:20px;display:flex;flex-direction:column;gap:16px;text-align:left;font-weight:700}
        .wl-input,.wl-city{display:block;width:100%;font:inherit;border:3px solid #2A1630;box-shadow:3px 3px 0 #2A1630;padding:10px;background:#fff;color:#2A1630;margin-top:4px}
        .wl-cities{display:grid;grid-template-columns:1fr 1fr;gap:8px}
        .wl-cities label{position:relative}
        .wl-cities input{position:absolute;opacity:0;width:100%;height:100%;margin:0;cursor:pointer}
        .wl-city{text-align:center;font-size:15px;padding:10px 2px}
        .wl-cities input:focus-visible+span{outline:3px solid #0B5D5E;outline-offset:2px}
        .wl-cities input:checked+span{background:#C8175D;color:#fff}
        .wl-submit{font:800 17px 'Anek Latin';background:#2A1630;color:#fff;border:3px solid #2A1630;box-shadow:4px 4px 0 #C8175D;padding:14px 20px;cursor:pointer;letter-spacing:.02em}
        .wl-submit:hover{background:#C8175D;box-shadow:4px 4px 0 #2A1630}
        .wl-submit:disabled{opacity:.6;cursor:not-allowed}
        .wl-err{color:#C8175D;font-weight:600;font-size:14px;margin:0}
        .wl-fine{font-size:13px;color:#9A8AA6;text-align:center;margin:0}
        .wl-thanks{max-width:440px;margin:60px auto 0;padding:30px 20px;text-align:center;border:3px solid #2A1630;box-shadow:5px 5px 0 #F4A300;background:#FFF6E4}
        .wl-thanks-emoji{font-size:48px;display:block;margin-bottom:16px}
        .wl-thanks h2{font-size:28px;font-weight:800;margin:0 0 10px}
        .wl-thanks p{color:#5A4560;font-size:16px;margin:0}
        .wl-say{display:none}
        .wl-crop{display:contents}
        @media(max-width:700px){
          .wl-nav{position:relative;padding:14px 6.15vw 0}
          .wl-step,.wl-hint{display:none}
          .wl-join-btn{display:grid;place-items:center;min-height:44px;padding:5px 9px;font-size:clamp(14px,4vw,16px);text-align:center}
          @media(max-width:360px){
            .wl-nav{padding-inline:12px}
            .wl-logo{font-size:18px;gap:4px}
          }
          .wl-logo{height:45px}
          .wl-hero{position:absolute;clip-path:inset(50%);width:1px;height:1px;padding:0;overflow:hidden}
          .wl-stage{margin:clamp(42px,calc(33vw - 59px),84px) 0 0}
          .wl-sticky{position:static;height:auto;padding:0;gap:0}
          .wl-say{display:flex;flex-direction:column;gap:9px;width:100%;padding:0 4.1vw 14px}
          .wl-b{margin:0;position:relative;font:800 clamp(16px,5.4vw,24px)/1 'Anek Latin',Arial,sans-serif;background:white;border:3px solid var(--ink);box-shadow:3px 3px var(--ink);padding:8px 12px 6px}
          @media(prefers-reduced-motion:no-preference){
            .wl-b{opacity:0;transform:translateY(12px) scale(.88);transition:opacity .22s,transform .4s cubic-bezier(.2,1.65,.4,1)}
            .wl-b.on{opacity:1;transform:none}
          }
          .wl-b0{align-self:center}
          .wl-b1{align-self:flex-start;color:var(--rani)}
          .wl-b2{align-self:flex-end;color:var(--rani)}
          .wl-b::after{content:'';position:absolute;bottom:-10px;width:11px;height:7px;background:var(--ink);clip-path:polygon(0 0,100% 0,50% 100%)}
          .wl-b0::after{left:calc(50% - 5px)}.wl-b1::after{left:24px}.wl-b2::after{right:24px}
          .wl-scene{max-width:none;aspect-ratio:93/59;margin-top:clamp(24px,11.6vw,58px)}
          .wl-thanks{margin-top:clamp(48px,22vw,92px)}
          .wl-input{font-size:16px}
        }
      `}</style>
    </div>
  );
}
