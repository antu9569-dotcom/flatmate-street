'use client';
import { ReactNode, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Profile } from '@/lib/profile';

// Wraps the pages used once an area is open: checks she is signed in, approved and in an open area,
// then shows the page with a bottom bar (Browse, Likes you, Chats).

export type Me = { id: string; profile: Profile; areaName: string; city: string; areas: Record<string, string> };

export default function AppShell({ children }: { children: (me: Me) => ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [gate, setGate] = useState<'loading' | 'out' | 'pending' | 'closed' | 'ok'>('loading');
  const [areaName, setAreaName] = useState('');
  const path = usePathname();

  useEffect(() => {
    if (!supabase) return setGate('out');
    (async () => {
      const { data } = await supabase!.auth.getSession();
      const u = data.session?.user;
      if (!u) return setGate('out');
      const { data: st } = await supabase!.rpc('my_status');
      const s = st?.[0];
      if (!s) return setGate('out');
      setAreaName(s.area_name);
      if (s.selfie_status !== 'approved') return setGate('pending');
      if (!s.area_open) return setGate('closed');
      const [{ data: p }, { data: a }] = await Promise.all([
        supabase!.from('profiles').select('*').eq('id', u.id).single(),
        supabase!.from('areas').select('key,name,city'),
      ]);
      const areas = Object.fromEntries((a || []).map((x: any) => [x.key, x.name]));
      const city = (a || []).find((x: any) => x.key === p.area_key)?.city || '';
      setMe({ id: u.id, profile: p, areaName: s.area_name, city, areas });
      setGate('ok');
    })();
  }, []);

  if (gate !== 'ok' || !me) {
    const text = {
      loading: 'Loading',
      out: 'Sign in or join first.',
      pending: 'Your selfie is still being checked. We will let you in as soon as it is approved.',
      closed: `Matching has not opened in ${areaName} yet. Invite friends to open it sooner.`,
    }[gate as 'loading' | 'out' | 'pending' | 'closed'];
    return (
      <div id="join"><div className="center">
        <p className="notice">{text}</p>
        {gate !== 'loading' && <Link className="btn" href="/join">{gate === 'out' ? 'Join or sign in' : 'See my place in line'}</Link>}
      </div></div>
    );
  }

  const tab = (href: string, label: string) => (
    <Link href={href} aria-current={path.startsWith(href) ? 'page' : undefined}>{label}</Link>
  );
  return (
    <div id="join">
      <div className="app">{children(me)}</div>
      <nav className="tabs" aria-label="Main">{tab('/browse', 'Browse')}{tab('/likes', 'Likes you')}{tab('/chats', 'Chats')}</nav>
    </div>
  );
}
