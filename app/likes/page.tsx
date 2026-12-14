'use client';
import { useEffect, useState } from 'react';
import AppShell, { Me } from '@/components/AppShell';
import ProfileCard from '@/components/ProfileCard';
import HideSheet from '@/components/HideSheet';
import MatchScreen from '@/components/MatchScreen';
import { supabase } from '@/lib/supabase';
import { CITY_NAMES } from '@/lib/cities';
import { Profile, Media, loadMedia } from '@/lib/profile';

// Women who liked her: which photo or prompt they liked, and their note. Like back to match.

type Like = { from_user: string; target: string; note: string | null; created_at: string };
type Item = { like: Like; p: Profile; media: Media };

function likedWhat(p: Profile, target: string) {
  const [kind, n] = target.split(':');
  if (kind === 'prompt') return `your prompt "${p.prompts?.[+n - 1]?.q || ''}"`;
  if (kind === 'photo') return `your photo ${n}`;
  return 'your profile';
}

function Likes({ me }: { me: Me }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [open, setOpen] = useState<Item | null>(null);
  const [hiding, setHiding] = useState(false);
  const [mine, setMine] = useState<string>();
  const [match, setMatch] = useState<{ name: string; photo?: string; id?: number } | null>(null);
  const [err, alertLike] = useState('');

  async function load() {
    const sb = supabase!;
    const [{ data: likes }, { data: passes }, { data: matches }] = await Promise.all([
      sb.from('likes').select('from_user,target,note,created_at').eq('to_user', me.id).order('created_at', { ascending: false }),
      sb.from('passes').select('to_user').eq('from_user', me.id),
      sb.from('matches').select('user_a,user_b'),
    ]);
    const skip = new Set([...(passes || []).map(x => x.to_user), ...(matches || []).flatMap(m => [m.user_a, m.user_b])]);
    const fresh = (likes || []).filter(l => !skip.has(l.from_user));
    if (!fresh.length) return setItems([]);
    const { data: profs } = await sb.from('profiles').select('*').in('id', fresh.map(l => l.from_user));
    const list: Item[] = [];
    for (const like of fresh) {
      const p = (profs || []).find(x => x.id === like.from_user);
      if (p) list.push({ like, p, media: await loadMedia(p) });
    }
    setItems(list);
  }
  useEffect(() => { load(); loadMedia(me.profile).then(m => setMine(m.photos[0])); }, []);

  const drop = (id: string) => { setItems(l => (l || []).filter(x => x.p.id !== id)); setOpen(null); };

  async function likeBack(it: Item) {
    const { error } = await supabase!.from('likes').insert({ from_user: me.id, to_user: it.p.id, target: 'back' });
    if (error) return alertLike(error.message);
    const { data: m } = await supabase!.from('matches').select('id')
      .or(`and(user_a.eq.${me.id},user_b.eq.${it.p.id}),and(user_a.eq.${it.p.id},user_b.eq.${me.id})`).maybeSingle();
    setMatch({ name: it.p.first_name, photo: it.media.photos[0], id: m?.id });
    drop(it.p.id);
  }
  async function pass(it: Item) {
    await supabase!.from('passes').upsert({ from_user: me.id, to_user: it.p.id });
    drop(it.p.id);
  }

  if (!items) return <p>Loading</p>;

  if (open) return (
    <>
      <button className="chip" onClick={() => setOpen(null)} style={{ marginBottom: 12 }}>&larr; All likes</button>
      <div className="tip"><b>{open.p.first_name}</b> liked {likedWhat(me.profile, open.like.target)}{open.like.note && <>: &ldquo;{open.like.note}&rdquo;</>}</div>
      <ProfileCard p={open.p} media={open.media} areaName={me.areas[open.p.area_key] || ''} cityName={CITY_NAMES[me.city] || me.city} onHide={() => setHiding(true)} />
      <p className="err" role="alert">{err}</p>
      <div className="likeback">
        <button className="btn ghost" onClick={() => pass(open)}>Pass</button>
        <button className="btn" onClick={() => likeBack(open)}>Like back</button>
      </div>
      {hiding && <HideSheet me={me.id} them={open.p.id} name={open.p.first_name} onClose={() => setHiding(false)} onDone={() => { setHiding(false); drop(open.p.id); }} />}
    </>
  );

  return (
    <>
      <h2 style={{ fontSize: 32, marginBottom: 12 }}>Likes you</h2>
      {!items.length && <p>No new likes yet. A good first photo and a fun prompt help.</p>}
      <div className="likelist">
        {items.map(it => (
          <button key={it.p.id} className="likerow" onClick={() => setOpen(it)}>
            <span className="av">{it.media.photos[0] && <img src={it.media.photos[0]} alt="" />}</span>
            <span><b>{it.p.first_name}, {it.p.age}</b><br />liked {likedWhat(me.profile, it.like.target)}
              {it.like.note && <em>&ldquo;{it.like.note}&rdquo;</em>}</span>
          </button>
        ))}
      </div>
      {match && <MatchScreen mine={mine} theirs={match.photo} name={match.name} matchId={match.id} onClose={() => setMatch(null)} />}
    </>
  );
}

export default function Page() {
  return <AppShell>{me => <Likes me={me} />}</AppShell>;
}
