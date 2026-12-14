'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';

// Hide (block) a woman, and optionally report her to the review team.
const REASONS = ['Fake profile or photos', 'Not a woman', 'Rude or unsafe messages', 'Asking for money', 'Something else'];

export default function HideSheet({ me, them, name, onDone, onClose }: {
  me: string; them: string; name: string; onDone: () => void; onClose: () => void;
}) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  async function go() {
    setBusy(true);
    await supabase!.from('blocks').upsert({ blocker: me, blocked: them });
    if (reason) await supabase!.from('reports').insert({ reporter: me, reported: them, reason });
    onDone();
  }
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={`Hide ${name}`}>
      <div className="in">
        <div className="grp">Hide {name}? You will not see each other again.</div>
        <p style={{ margin: '6px 0' }}>Want to tell us why? This goes to our review team, never to her.</p>
        <div className="chips">{REASONS.map(r => (
          <button key={r} type="button" className="chip" aria-pressed={reason === r} onClick={() => setReason(reason === r ? '' : r)}>{r}</button>
        ))}</div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn" disabled={busy} onClick={go}>{reason ? 'Hide and report' : 'Hide'}</button>
        </div>
      </div>
    </div>
  );
}
