'use client';
import { useState } from 'react';

// Opens when she taps a message button: her first message, about a photo, a prompt or the whole profile.
export default function LikeSheet({ label, name, onSend, onClose }: {
  label: string; name: string; onSend: (note: string) => Promise<void>; onClose: () => void;
}) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={`Message ${name}`}>
      <div className="in">
        <div className="grp">{label === 'profile' ? `Message ${name}` : `Message ${name} about her ${label}`}</div>
        <textarea autoFocus maxLength={200} placeholder="Say hi, ask about the flat, rent, move-in date..." value={note} onChange={e => setNote(e.target.value)} />
        <div className="count">{note.length}/200</div>
        <p className="err" role="alert">{err}</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn" disabled={busy} onClick={async () => {
            setBusy(true); setErr('');
            if (!note.trim()) { setErr('Write a message first.'); setBusy(false); return; }
            try { await onSend(note.trim()); } catch (e: any) { setErr(e?.message || 'That did not go through.'); setBusy(false); }
          }}>{busy ? 'Sending' : 'Send message'}</button>
        </div>
      </div>
    </div>
  );
}
