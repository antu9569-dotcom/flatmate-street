'use client';
import Link from 'next/link';

// "It's a match": both first photos, then straight to the chat. Plain type, not pixel, as Antu asked.
export default function MatchScreen({ mine, theirs, name, matchId, onClose }: {
  mine?: string; theirs?: string; name: string; matchId?: number; onClose: () => void;
}) {
  return (
    <div className="match" role="dialog" aria-modal="true" aria-label="It's a match">
      <div className="in">
        <div className="pair">
          <div className="ph1">{mine && <img src={mine} alt="You" />}</div>
          <div className="key" aria-hidden="true">&#128273;</div>
          <div className="ph2">{theirs && <img src={theirs} alt={name} />}</div>
        </div>
        <h2>It&rsquo;s a match!</h2>
        <p>You and {name} both liked each other. Say hi and talk about the flat.</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          {matchId && <Link className="btn" href={`/chats/${matchId}`}>Send a message</Link>}
          <button className="btn ghost" onClick={onClose}>Keep browsing</button>
        </div>
      </div>
    </div>
  );
}
