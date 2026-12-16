'use client';
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

// The front page: the pixel street, the city picker and the call to action.
export default function Street() {
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    let cleanup: (() => void) | undefined;
    let alive = true;
    // Keep an invite code from a friend's link (?ref=abc123) for the sign-up.
    const ref = new URLSearchParams(location.search).get('ref');
    if (ref) try { localStorage.setItem('flatmate-ref', ref); } catch {}
    import('@/lib/street/engine').then(({ mountStreet }) => {
      if (alive && root.current) cleanup = mountStreet(root.current, {});
    });
    return () => { alive = false; cleanup?.(); };
  }, []);

  // The outer div stays React's own node: GSAP wraps the pinned #home in a spacer, which React must not remove itself.
  return (
    <div>
    <div id="home" ref={root}>
      <div className="top">
        <div className="brand">gharwali <button className="btn ghost" style={{ marginLeft: 12, fontSize: 14, minHeight: 36, padding: '4px 12px' }} onClick={() => router.push('/join')}>Sign in</button></div>
        <div>
          <div className="cities" id="cities" role="group" aria-label="Pick your city"></div>
          <div className="cities sub" id="ncr" role="group" aria-label="Pick a part of Delhi NCR" hidden style={{ marginTop: 8 }}></div>
        </div>
      </div>
      <div className="stage">
        <canvas id="street" role="img" aria-label="Pixel-art street"></canvas>
        <div className="over">
          <div className="headline">
            <h1 id="h1">Somewhere in Mumbai is your next flatmate.</h1>
            <div className="row">
              <button className="btn" id="go" onClick={() => router.push('/join')}>Find my flatmate</button>
              <span className="note">Women only. Every profile verified.</span>
            </div>
          </div>
          <div id="cap" aria-live="polite"></div>
        </div>
        <div className="hint" id="hint">Scroll to walk the street</div>
      </div>
    </div>
    </div>
  );
}
