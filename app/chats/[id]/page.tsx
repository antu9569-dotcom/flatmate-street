'use client';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import AppShell, { Me } from '@/components/AppShell';
import { supabase } from '@/lib/supabase';

// One chat. New messages arrive live. The likes that made the match sit at the top as the opener.

type Msg = { id: number; sender: string; body: string; created_at: string };

function Chat({ me }: { me: Me }) {
  const { id } = useParams<{ id: string }>();
  const matchId = Number(id);
  const [name, setName] = useState('');
  const [other, setOther] = useState('');
  const [openers, setOpeners] = useState<{ from: string; text: string }[]>([]);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sb = supabase!;
    (async () => {
      const { data: m } = await sb.from('matches').select('user_a,user_b').eq('id', matchId).maybeSingle();
      if (!m) return setErr('This chat is not available.');
      const o = m.user_a === me.id ? m.user_b : m.user_a;
      setOther(o);
      const [{ data: p }, { data: likes }, { data: ms }] = await Promise.all([
        sb.from('profiles').select('first_name,prompts').eq('id', o).maybeSingle(),
        sb.from('likes').select('from_user,target,note').or(`and(from_user.eq.${me.id},to_user.eq.${o}),and(from_user.eq.${o},to_user.eq.${me.id})`),
        sb.from('messages').select('id,sender,body,created_at').eq('match_id', matchId).order('created_at'),
      ]);
      setName(p?.first_name || 'Your match');
      setOpeners((likes || []).filter(l => l.target !== 'back').map(l => {
        const whose = l.from_user === me.id ? (p?.prompts || []) : (me.profile.prompts || []);
        const [kind, n] = l.target.split(':');
        const what = kind === 'prompt' ? `"${whose[+n - 1]?.q || 'a prompt'}"` : `photo ${n}`;
        return { from: l.from_user, text: `Liked ${what}${l.note ? `: ${l.note}` : ''}` };
      }));
      setMsgs(ms || []);
    })();
    const ch = sb.channel(`chat-${matchId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `match_id=eq.${matchId}` },
        payload => setMsgs(l => l.some(x => x.id === (payload.new as Msg).id) ? l : [...l, payload.new as Msg]))
      .subscribe();
    return () => { sb.removeChannel(ch); };
  }, [matchId]);

  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [msgs.length]);

  async function send() {
    const body = text.trim();
    if (!body) return;
    setText(''); setErr('');
    const { data, error } = await supabase!.from('messages').insert({ match_id: matchId, sender: me.id, body }).select().single();
    if (error) { setErr('Not sent. Try again.'); setText(body); return; }
    setMsgs(l => l.some(x => x.id === data.id) ? l : [...l, data]);
  }

  return (
    <div className="chat">
      <div className="bar"><Link className="back btn ghost" style={{ minHeight: 44, boxShadow: 'none' }} href="/chats" aria-label="All chats">&larr;</Link><h2 style={{ fontSize: 26 }}>{name}</h2></div>
      <div className="tip">Meet in a public place first and visit the flat together in daylight. Never send money before you have seen the flat.</div>
      {openers.map((o, i) => <div key={i} className={`bubble opener ${o.from === me.id ? 'me' : ''}`}>{o.text}</div>)}
      {msgs.map(m => <div key={m.id} className={`bubble ${m.sender === me.id ? 'me' : ''}`}>{m.body}</div>)}
      <div ref={end} />
      <p className="err" role="alert">{err}</p>
      <form className="composer" onSubmit={e => { e.preventDefault(); send(); }}>
        <input value={text} maxLength={2000} placeholder={`Message ${name}`} aria-label="Message" onChange={e => setText(e.target.value)} />
        <button className="btn" disabled={!text.trim() || !other}>Send</button>
      </form>
    </div>
  );
}

export default function Page() {
  return <AppShell>{me => <Chat me={me} />}</AppShell>;
}
