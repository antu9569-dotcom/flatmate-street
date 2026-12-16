'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell, { Me } from '@/components/AppShell';
import ProfileCard from '@/components/ProfileCard';
import { supabase } from '@/lib/supabase';
import { loadMedia, Media } from '@/lib/profile';

// The woman's own profile: what others see, plus sign out.
function MePage({ me }: { me: Me }) {
  const [media, setMedia] = useState<Media | null>(null);
  useEffect(() => { loadMedia(me.profile).then(setMedia); }, [me.profile]);
  if (!media) return <div className="center">Loading</div>;
  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <h2 style={{ margin: 0, fontSize: 24 }}>Your profile</h2>
        <Link href="/join" className="btn ghost" style={{ padding: '6px 12px' }}>Edit</Link>
      </div>
      <p style={{ color: '#5A4560', margin: '0 0 14px' }}>This is what other women see.</p>
      <ProfileCard p={me.profile} media={media} areaName={me.areaName} cityName={me.city} />
      <div style={{ marginTop: 24, borderTop: '2px solid var(--ink)', paddingTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: '#5A4560' }}>Signed in</span>
        <button className="btn ghost" onClick={async () => { await supabase!.auth.signOut(); location.href = '/'; }}>Sign out</button>
      </div>
    </div>
  );
}

export default function Page() { return <AppShell>{(me) => <MePage me={me} />}</AppShell>; }
