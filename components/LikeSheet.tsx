'use client';
import { useState } from 'react';

// Opens when she taps a heart: shows what she is liking and an optional note.
export default function LikeSheet({ label, name, onSend, onClose }: {
  label: string; name: string; onSend: (note: string) => Promise<void>; onClose: () => void;
}) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={`Like ${name}'s ${label}`}>
      <div className="in">
        <div className="grp">You are liking {name}&rsquo;s {label}</div>
        <textarea autoFocus maxLength={140} placeholder="Add a note (optional)" value={note} onChange={e => setNote(e.target.value)} />
        <div className="count">{note.length}/140</div>
        <p className="err" role="alert">{err}</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn" disabled={busy} onClick={async () => {
            setBusy(true); setErr('');
            try { await onSend(note.trim()); } catch (e: any) { setErr(e?.message || 'That did not go through.'); setBusy(false); }
          }}>{busy ? 'Sending' : 'Send like'}</button>
        </div>
      </div>
    </div>
  );
}
