'use client';
import { ReactNode } from 'react';
import { Profile, Media, NOT_SAY, flatLine, rupees } from '@/lib/profile';

// One profile, Hinge-style: photos and prompts take turns, each with its own message button.
// Order: photo 1, vitals, flat line, prompt 1, photo 2, basics, prompt 2, photo 3, likes, prompt 3, more photos, room.

type Props = {
  p: Profile; media: Media; areaName: string; cityName: string;
  onLike?: (target: string, label: string) => void;
  onHide?: () => void;
  highlight?: string; // e.g. 'prompt:1' to mark what was liked
};

const Bubble = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v12H9l-5 4V4z" fill="currentColor" /></svg>
);

export default function ProfileCard({ p, media, areaName, cityName, onLike, onHide, highlight }: Props) {
  const prompts = (p.prompts || []).filter(x => x.a?.trim());
  const vitals = Object.entries(p.vitals || {}).filter(([, v]) => v && v !== NOT_SAY);

  const like = (target: string, label: string) => onLike && (
    <button className="like" aria-label={`Message about ${label}`} onClick={() => onLike(target, label)}><Bubble /></button>
  );
  const ring = (target: string) => (highlight === target ? { outline: '4px solid var(--rani)', outlineOffset: 3 } : undefined);

  const photo = (i: number, top?: ReactNode) => media.photos[i] ? (
    <div className="card" key={`ph${i}`} style={ring(`photo:${i + 1}`)}>
      <div className="pic"><img src={media.photos[i]} alt={`${p.first_name}, photo ${i + 1}`} />{top}</div>
      {like(`photo:${i + 1}`, `photo ${i + 1}`)}
    </div>
  ) : null;

  const prompt = (i: number) => prompts[i] ? (
    <div className="card" key={`pr${i}`} style={ring(`prompt:${i + 1}`)}>
      <div className="q"><span>{prompts[i].q}</span><div>{prompts[i].a}</div></div>
      {like(`prompt:${i + 1}`, `"${prompts[i].q}"`)}
    </div>
  ) : null;

  return (
    <div className="prof">
      {photo(0, <div className="name"><h3>{p.first_name}, {p.age}</h3><b>Verified</b></div>)}

      <div className="card">
        <div className="vit">
          <div>{areaName}</div>
          {p.budget ? <div>Up to {rupees(p.budget)}</div> : null}
          {vitals.map(([k, v]) => <div key={k} title={k}>{v}</div>)}
        </div>
        <div className="who"><p style={{ margin: 0, fontWeight: 700, color: 'var(--ink)' }}>{flatLine(p, areaName)}</p></div>
      </div>

      {prompt(0)}
      {photo(1)}

      <div className="card"><div className="who">
        {p.job && <p><b>{p.role === 'Student' ? 'Studies' : 'Works as'}</b> {p.job}</p>}
        <p><b>Lives in</b> {areaName}, {cityName}</p>
        {p.hometown && <p><b>From</b> {p.hometown}</p>}
        {!!p.languages?.length && <p><b>Speaks</b> {p.languages.join(', ')}</p>}
      </div></div>

      {prompt(1)}
      {photo(2)}

      {!!p.likes?.length && <div className="card"><div className="likes">{p.likes.slice(0, 6).map(l => <span key={l}>{l}</span>)}</div></div>}

      {prompt(2)}
      {media.photos.slice(3).map((_, j) => photo(j + 3))}

      {p.room && (
        <div className="card">
          <div className="who">
            <h3 style={{ fontSize: 24 }}>Her room</h3>
            <p>{[p.room.bhk, p.room.furnished, p.room.rent && `${rupees(p.room.rent)} a month`, p.room.deposit && `${rupees(p.room.deposit)} deposit`].filter(Boolean).join(' · ')}</p>
          </div>
          {media.room.map((u, i) => <div className="pic" key={u} style={{ aspectRatio: '4/3' }}><img src={u} alt={`Room photo ${i + 1}`} /></div>)}
        </div>
      )}

      {onLike && <button className="btn" style={{ width: '100%' }} onClick={() => onLike('profile', 'profile')}>Message {p.first_name}</button>}

      {onHide && <button className="hide" onClick={onHide}>Hide or report {p.first_name}</button>}
    </div>
  );
}
