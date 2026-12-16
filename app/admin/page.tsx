'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

// Review page for admins: every new profile waits here, hidden, until approved. Watch her live-check video,
// compare her selfie with her photos and glance at her social link, then approve or reject.
// Sign in on /join first with an email that is listed in the admins table (see README).

type Pending = { user_id: string; selfie_submitted_at: string; name: string; age: number; area: string; selfie?: string; video?: string; social?: string; photos: string[] };
type AreaRow = { key: string; city: string; name: string; target: number; is_open: boolean; joined: number };

export default function Admin() {
  const [state, setState] = useState<'loading' | 'out' | 'no' | 'ok'>('loading');
  const [pending, setPending] = useState<Pending[]>([]);
  const [areas, setAreas] = useState<AreaRow[]>([]);

  async function load() {
    const sb = supabase!;
    const { data: v } = await sb.from('verifications').select('user_id,selfie_submitted_at').eq('selfie_status', 'pending').order('selfie_submitted_at');
    const ids = (v || []).map(r => r.user_id);
    const { data: profs } = ids.length ? await sb.from('profiles').select('id,first_name,age,area_key,photo_count').in('id', ids) : { data: [] as any[] };
    const { data: priv } = ids.length ? await sb.from('private_details').select('user_id,social').in('user_id', ids) : { data: [] as any[] };
    const list: Pending[] = [];
    for (const r of v || []) {
      const p = (profs || []).find((x: any) => x.id === r.user_id);
      const s = await sb.storage.from('selfies').createSignedUrl(`${r.user_id}/selfie.jpg`, 600);
      const { data: files } = await sb.storage.from('selfies').list(r.user_id);
      const clipName = (files || []).find((f: any) => f.name.startsWith('check.'))?.name;
      const vid = clipName ? await sb.storage.from('selfies').createSignedUrl(`${r.user_id}/${clipName}`, 600) : null;
      const paths = Array.from({ length: p?.photo_count || 0 }, (_, i) => `${r.user_id}/${i + 1}.jpg`);
      const ph = paths.length ? await sb.storage.from('photos').createSignedUrls(paths, 600) : { data: [] };
      list.push({ user_id: r.user_id, selfie_submitted_at: r.selfie_submitted_at, name: p?.first_name || '?', age: p?.age, area: p?.area_key || '',
        selfie: s.data?.signedUrl, video: vid?.data?.signedUrl, social: (priv || []).find((x: any) => x.user_id === r.user_id)?.social, photos: (ph.data || []).map((x: any) => x.signedUrl).filter(Boolean) });
    }
    setPending(list);
    const { data: a } = await sb.from('areas').select('key,city,name,target,is_open').order('city');
    const { data: w } = await sb.from('waitlist').select('area_key');
    setAreas((a || []).map((x: any) => ({ ...x, joined: (w || []).filter((y: any) => y.area_key === x.key).length })));
  }

  useEffect(() => {
    if (!supabase) return setState('out');
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) return setState('out');
      const { data: isAdmin } = await supabase!.rpc('is_admin');
      if (!isAdmin) return setState('no');
      setState('ok'); load();
    });
  }, []);

  async function review(id: string, status: 'approved' | 'rejected') {
    const { data } = await supabase!.auth.getUser();
    await supabase!.from('verifications').update({ selfie_status: status, reviewed_by: data.user?.id, reviewed_at: new Date().toISOString() }).eq('user_id', id);
    setPending(p => p.filter(x => x.user_id !== id));
  }

  async function toggle(a: AreaRow) {
    await supabase!.from('areas').update({ is_open: !a.is_open }).eq('key', a.key);
    setAreas(list => list.map(x => x.key === a.key ? { ...x, is_open: !x.is_open } : x));
  }

  if (state !== 'ok') return (
    <div id="join"><div className="center">
      <h2 style={{ fontSize: 32 }}>Review</h2>
      <p className="notice">{state === 'loading' ? 'Loading' : state === 'out' ? 'Sign in on the join page first.' : 'This account is not an admin.'}</p>
      <Link className="btn ghost" href="/join">Go to sign in</Link>
    </div></div>
  );

  return (
    <div id="join"><div className="app" style={{ maxWidth: 900 }}>
      <h2 style={{ fontSize: 32, marginBottom: 12 }}>Profiles waiting for approval ({pending.length})</h2>
      <p className="tip">Nobody here is visible yet. Watch the live-check video, compare the selfie with her photos and open her social link. Approve only if you are sure she is a woman and the same person in every photo. When unsure, reject; she can try again.</p>
      {pending.map(p => (
        <div key={p.user_id} className="pr">
          <div className="grp">{p.name}, {p.age} &middot; {p.area}</div>
          {p.social && <p style={{ margin: '6px 0' }}>Social: <a href={/^https?:\/\//i.test(p.social) ? p.social : `https://${p.social}`} target="_blank" rel="noopener noreferrer">{p.social}</a></p>}
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', margin: '10px 0' }}>
            {p.video && <figure style={{ margin: 0 }}><video src={p.video} controls playsInline style={{ height: 180, border: '3px solid var(--rani)' }} /><figcaption>Live check video</figcaption></figure>}
            {p.selfie && <figure style={{ margin: 0 }}><img src={p.selfie} alt="Live selfie" style={{ height: 180, border: '3px solid var(--rani)' }} /><figcaption>Live selfie</figcaption></figure>}
            {p.photos.map((u, i) => <img key={i} src={u} alt={`Photo ${i + 1}`} style={{ height: 180, border: '3px solid var(--ink)' }} />)}
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn" onClick={() => review(p.user_id, 'approved')}>Approve</button>
            <button className="btn ghost" onClick={() => review(p.user_id, 'rejected')}>Reject</button>
          </div>
        </div>
      ))}
      <h2 style={{ fontSize: 32, margin: '28px 0 12px' }}>Areas</h2>
      {areas.map(a => (
        <div key={a.key} className="pr" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <span><b>{a.name}</b>, {a.city} &middot; {a.joined}/{a.target} joined</span>
          <button className={a.is_open ? 'btn' : 'btn ghost'} onClick={() => toggle(a)}>{a.is_open ? 'Open' : 'Closed'}</button>
        </div>
      ))}
    </div></div>
  );
}
