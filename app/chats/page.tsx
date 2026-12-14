'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell, { Me } from '@/components/AppShell';
import { supabase } from '@/lib/supabase';
import { loadMedia } from '@/lib/profile';

// Her matches, newest first, with the last message.

type Row = { id: number; name: string; photo?: string; last?: string; at: string };

function Chats({ me }: { me: Me }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    (async () => {
      const sb = supabase!;
      const { data: ms } = await sb.from('matches').select('id,user_a,user_b,created_at').order('created_at', { ascending: false });
      const other = (m: any) => (m.user_a === me.id ? m.user_b : m.user_a);
      const ids = (ms || []).map(other);
      if (!ids.length) return setRows([]);
      const [{ data: profs }, { data: msgs }] = await Promise.all([
        sb.from('profiles').select('*').in('id', ids),
        sb.from('messages').select('match_id,body,created_at').in('match_id', (ms || []).map(m => m.id)).order('created_at', { ascending: false }),
      ]);
      const list: Row[] = [];
      for (const m of ms || []) {
        const p = (profs || []).find(x => x.id === other(m));
        if (!p) continue; // hidden or no longer visible
        const last = (msgs || []).find(x => x.match_id === m.id);
        list.push({ id: m.id, name: p.first_name, photo: (await loadMedia({ ...p, room_photo_count: 0, photo_count: 1 })).photos[0], last: last?.body, at: last?.created_at || m.created_at });
      }
      setRows(list.sort((a, b) => b.at.localeCompare(a.at)));
    })();
  }, []);

  if (!rows) return <p>Loading</p>;
  return (
    <>
      <h2 style={{ fontSize: 32, marginBottom: 12 }}>Chats</h2>
      {!rows.length && <p>No matches yet. When someone you liked likes you back, your chat shows up here.</p>}
      <div className="likelist">
        {rows.map(r => (
          <Link key={r.id} className="likerow" href={`/chats/${r.id}`}>
            <span className="av">{r.photo && <img src={r.photo} alt="" />}</span>
            <span><b>{r.name}</b><br />{r.last ? r.last.slice(0, 60) : <em>New match. Say hi!</em>}</span>
          </Link>
        ))}
      </div>
    </>
  );
}

export default function Page() {
  return <AppShell>{me => <Chats me={me} />}</AppShell>;
}
