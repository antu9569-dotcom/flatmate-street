'use client';
import { useEffect, useState } from 'react';
import AppShell, { Me } from '@/components/AppShell';
import ProfileCard from '@/components/ProfileCard';
import LikeSheet from '@/components/LikeSheet';
import HideSheet from '@/components/HideSheet';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { CITY_NAMES } from '@/lib/cities';
import { Profile, Media, loadMedia } from '@/lib/profile';

// One profile at a time. Message her about a photo, a prompt or the whole profile, or pass with the X.

function Browse({ me }: { me: Me }) {
  const [feed, setFeed] = useState<Profile[] | null>(null);
  const [media, setMedia] = useState<Media>({ photos: [], room: [] });
  const [liking, setLiking] = useState<{ target: string; label: string } | null>(null);
  const [hiding, setHiding] = useState(false);
  const [sent, setSent] = useState<{ name: string; id?: number } | null>(null);
  const p = feed?.[0];

  async function load() {
    const { data } = await supabase!.rpc('browse_feed');
    setFeed(data || []);
  }
  useEffect(() => { load(); }, []);
  useEffect(() => { if (p) { setMedia({ photos: [], room: [] }); loadMedia(p).then(setMedia); window.scrollTo(0, 0); } }, [p?.id]);

  const nextOne = () => setFeed(f => {
    const rest = (f || []).slice(1);
    if (!rest.length) setTimeout(load, 0);
    return rest;
  });

  async function sendLike(note: string) {
    const { error } = await supabase!.from('likes').insert({ from_user: me.id, to_user: p!.id, target: liking!.target, note: note || null });
    if (error) throw error;
    const { data: m } = await supabase!.from('matches').select('id')
      .or(`and(user_a.eq.${me.id},user_b.eq.${p!.id}),and(user_a.eq.${p!.id},user_b.eq.${me.id})`).maybeSingle();
    setLiking(null);
    setSent({ name: p!.first_name, id: m?.id });
    nextOne();
  }

  async function pass() {
    await supabase!.from('passes').upsert({ from_user: me.id, to_user: p!.id });
    nextOne();
  }

  if (!feed) return <p>Loading</p>;
  if (!p) return (
    <div className="center" style={{ padding: '40px 0' }}>
      <h2 style={{ fontSize: 32 }}>That&rsquo;s everyone for now</h2>
      {sent?.id && <p>Message sent to {sent.name}. <Link href={`/chats/${sent.id}`}>Open the chat</Link></p>}
      <p>New women join every day. Check back soon, or invite a friend from your waitlist page.</p>
    </div>
  );

  return (
    <>
      {sent && (
        <p className="notice" role="status">
          Message sent to {sent.name}. {sent.id && <Link href={`/chats/${sent.id}`}>Open the chat</Link>}
        </p>
      )}
      <ProfileCard p={p} media={media} areaName={p.area_text || me.areas[p.area_key] || ''} cityName={CITY_NAMES[me.city] || me.city}
        onLike={(target, label) => setLiking({ target, label })} onHide={() => setHiding(true)} />
      <button className="pass" aria-label={`Pass on ${p.first_name}`} onClick={pass}>&times;</button>
      {liking && <LikeSheet label={liking.label} name={p.first_name} onSend={sendLike} onClose={() => setLiking(null)} />}
      {hiding && <HideSheet me={me.id} them={p.id} name={p.first_name} onClose={() => setHiding(false)} onDone={() => { setHiding(false); nextOne(); }} />}
    </>
  );
}

export default function Page() {
  return <AppShell>{me => <Browse me={me} />}</AppShell>;
}
