'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { CITY_NAMES, savedCity } from '@/lib/cities';
import Liveness from '@/components/Liveness';
import ProfileCard from '@/components/ProfileCard';
import { VITALS, LIKES, LANGUAGES, PROMPT_GROUPS, HOME_PROMPTS, NOT_SAY, Prompt, Profile } from '@/lib/profile';

// The real sign-up: email code, her profile, photos, live selfie, then her place on the waitlist.

type Area = { key: string; city: string; name: string };

const STEPS = ['Email', 'Code', 'Basics', 'Photos', 'Room', 'Selfie', 'How you live', 'Likes', 'Prompts', 'Preview'];
// Screens in the order she sees them: sign in, live selfie first, then her profile and photos.
const ORDER = [0, 1, 5, 2, 3, 4, 6, 7, 8, 9];
const FIRST_AFTER_SIGN_IN = ORDER[2];
const FIRST_PROMPTS: Prompt[] = [{ q: '', a: '' }, { q: '', a: '' }, { q: '', a: '' }];

async function shrink(file: File): Promise<Blob> {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 1280 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(b => r(b!), 'image/jpeg', 0.85));
}

export default function Join() {
  const [step, setStep] = useState(-1); // -1 = loading, 99 = waitlist
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [uid, setUid] = useState('');
  const [city, setCity] = useState('mumbai');
  const [areas, setAreas] = useState<Area[]>([]);
  const [b, setB] = useState({ first_name: '', age: '', area_key: '', area_text: '', role: 'Working professional', looking: 'A flatmate to find a flat with', budget: '', move_month: '', phone: '', social: '', job: '', hometown: '' });
  const [langs, setLangs] = useState<string[]>(['English']);
  const [photos, setPhotos] = useState<{ blob: Blob; url: string }[]>([]);
  const [room, setRoom] = useState({ bhk: '2BHK', furnished: 'Semi-furnished', rent: '', deposit: '' });
  const [roomPhotos, setRoomPhotos] = useState<{ blob: Blob; url: string }[]>([]);
  const [selfie, setSelfie] = useState<Blob | null>(null);
  const [clip, setClip] = useState<Blob | null>(null);
  const [vitals, setVitals] = useState<Record<string, string>>({});
  const [likes, setLikes] = useState<string[]>([]);
  const [prompts, setPrompts] = useState<Prompt[]>(FIRST_PROMPTS);
  const [wait, setWait] = useState<any>(null);
  const [picking, setPicking] = useState<number | null>(null);
  const [pickCat, setPickCat] = useState(Object.keys(PROMPT_GROUPS)[0]);

  const hasRoom = b.looking === 'A flatmate for my flat';

  useEffect(() => {
    setCity(savedCity());
    const ref = new URLSearchParams(location.search).get('ref');
    if (ref) try { localStorage.setItem('flatmate-ref', ref); } catch {}
    if (!supabase) { setStep(0); return; }
    supabase.from('areas').select('key,city,name').order('name').then(({ data }) => setAreas(data || []));
    supabase.auth.getSession().then(async ({ data }) => {
      const u = data.session?.user;
      if (!u) return setStep(0);
      setUid(u.id); setEmail(u.email || '');
      if (!(await loadWaitlist())) setStep(FIRST_AFTER_SIGN_IN);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
        setUid(session.user.id); setEmail(session.user.email || '');
        if (!(await loadWaitlist())) setStep(FIRST_AFTER_SIGN_IN);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const cityAreas = useMemo(() => areas.filter(a => a.city === city), [areas, city]);
  // She types her area; a known one maps to its key, anything else goes in her city's "other areas" group.
  const typedArea = b.area_text.trim();
  const areaKey = typedArea ? (cityAreas.find(a => a.name.toLowerCase() === typedArea.toLowerCase())?.key || `${city}-other`) : '';
  const areaName = typedArea;

  async function loadWaitlist() {
    const { data } = await supabase!.rpc('my_waitlist');
    if (data && data.length) { setWait(data[0]); setStep(99); return true; }
    return false;
  }

  async function run(fn: () => Promise<void>) {
    setErr(''); setBusy(true);
    try { await fn(); } catch (e: any) { setErr(e?.message || 'Something went wrong. Try again.'); }
    setBusy(false);
  }

  const sendCode = () => run(async () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('That email does not look right.');
    const { error } = await supabase!.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: window.location.origin + '/join' } });
    if (error) throw error;
    setStep(1);
  });

  const checkCode = () => run(async () => {
    const { data, error } = await supabase!.auth.verifyOtp({ email, token: code.trim(), type: 'email' });
    if (error) throw new Error('That code did not work. Check the latest email and try again.');
    setUid(data.user!.id);
    if (!(await loadWaitlist())) setStep(FIRST_AFTER_SIGN_IN);
  });

  function addTo(set: typeof setPhotos, max: number, have: number, files: FileList | null) {
    if (!files) return;
    Promise.all(Array.from(files).slice(0, max - have).map(async f => {
      const blob = await shrink(f);
      return { blob, url: URL.createObjectURL(blob) };
    })).then(list => set(p => [...p, ...list].slice(0, max)));
  }

  const roomData = hasRoom ? { bhk: room.bhk, furnished: room.furnished, rent: room.rent ? +room.rent : undefined, deposit: room.deposit ? +room.deposit : undefined } : null;

  const finish = () => run(async () => {
    const sb = supabase!;
    // 1. Photos, room photos and the selfie frame, each in her own folder.
    const up = async (bucket: string, path: string, blob: Blob) => {
      const { error } = await sb.storage.from(bucket).upload(`${uid}/${path}`, blob, { upsert: true, contentType: 'image/jpeg' });
      if (error) throw error;
    };
    for (let i = 0; i < photos.length; i++) await up('photos', `${i + 1}.jpg`, photos[i].blob);
    if (hasRoom) for (let i = 0; i < roomPhotos.length; i++) await up('photos', `room-${i + 1}.jpg`, roomPhotos[i].blob);
    await up('selfies', 'selfie.jpg', selfie!);
    if (clip) {
      const { error } = await sb.storage.from('selfies').upload(`${uid}/check.${clip.type.includes('mp4') ? 'mp4' : 'webm'}`, clip, { upsert: true, contentType: clip.type || 'video/webm' });
      if (error) throw error;
    }
    // 2. Profile and private details.
    const p = await sb.from('profiles').upsert({
      id: uid, first_name: b.first_name.trim(), age: +b.age, area_key: areaKey, area_text: typedArea, role: b.role, looking: b.looking,
      budget: b.budget ? +b.budget : null, move_month: b.move_month || null, vitals, likes,
      prompts: prompts.filter(x => x.a.trim()), photo_count: photos.length,
      job: b.job.trim() || null, hometown: b.hometown.trim() || null, languages: langs,
      room: roomData, room_photo_count: hasRoom ? roomPhotos.length : 0,
    });
    if (p.error) throw p.error;
    const pd = await sb.from('private_details').upsert({ user_id: uid, phone: b.phone || null, social: b.social.trim() });
    if (pd.error) throw pd.error;
    // 3. Selfie goes to review, then she joins the waitlist for her area.
    const v = await sb.rpc('submit_selfie');
    if (v.error) throw v.error;
    let ref: string | null = null;
    try { ref = localStorage.getItem('flatmate-ref'); } catch {}
    const w = await sb.from('waitlist').insert({ user_id: uid, area_key: areaKey, referred_by: ref });
    if (w.error && w.error.code !== '23505') throw w.error;
    await loadWaitlist();
  });

  const answered = prompts.filter(x => x.a.trim().length >= 3);
  const ok = [
    /^\S+@\S+\.\S+$/.test(email),
    /^\d{6,8}$/.test(code.trim()),
    b.first_name.trim() && +b.age >= 18 && +b.age <= 80 && typedArea.length >= 2 && b.social.trim().length >= 5 && !!b.move_month && (hasRoom || +b.budget >= 1000),
    photos.length >= 3,
    !hasRoom || (+room.rent > 0),
    !!selfie,
    Object.keys(VITALS).every(k => vitals[k]),
    likes.length >= 3,
    answered.length >= 3 && answered.some(x => HOME_PROMPTS.includes(x.q)),
    true,
  ][step];
  const next = [sendCode, checkCode, null, null, null, null, null, null, null, finish][step];
  const pos = ORDER.indexOf(step);
  const go = (d: number) => { let i = pos + d; if (ORDER[i] === 4 && !hasRoom) i += d; setStep(ORDER[i]); };

  if (!supabase) return (
    <div id="join"><div className="center">
      <h2 style={{ fontSize: 32 }}>Almost ready</h2>
      <p className="notice">Sign-up turns on once the database is connected. If you set it up already, check NEXT_PUBLIC_SUPABASE_URL in Vercel: it should look like https://xxxx.supabase.co.</p>
      <Link className="btn ghost" href="/street">Back to the street</Link>
    </div></div>
  );

  if (step === -1) return <div id="join"><div className="center">Loading</div></div>;

  if (step === 99 && wait) {
    const link = `${location.origin}/join?ref=${wait.invite_code}`;
    return (
      <div id="join"><div className="center">
        <p className="grp">{wait.area_name}, {CITY_NAMES[wait.city] || wait.city}</p>
        {wait.is_open ? (
          <><div className="big">You are in.</div><p>{wait.area_name} is open. Browse women in your city and message anyone you would like to live with.</p>
            <Link className="btn" href="/browse">Start browsing</Link></>
        ) : (
          <>
            <div className="big">#{wait.position}</div>
            <p>in line in {wait.area_name}. Gharwali opens here at {wait.target} verified women. {wait.total} have joined so far.</p>
            <div className="prog" style={{ margin: '12px 0 20px' }}><i style={{ width: `${Math.min(100, (wait.total / wait.target) * 100)}%` }} /></div>
          </>
        )}
        <div className="tip" style={{ marginTop: 20 }}>Invite a friend. When she gets verified, you move up the line. {wait.points > 0 && <b>You have {wait.points} so far.</b>}</div>
        <div className="invite">
          <input readOnly value={link} aria-label="Your invite link" onFocus={e => e.target.select()} />
          <button className="btn" onClick={() => navigator.share ? navigator.share({ url: link }).catch(() => {}) : navigator.clipboard.writeText(link)}>Share</button>
        </div>
        <p style={{ marginTop: 24 }}><Link href="/street">Back to the street</Link></p>
      </div></div>
    );
  }

  const chip = (on: boolean, label: string, onClick: () => void) => (
    <button key={label} type="button" className="chip" aria-pressed={on} onClick={onClick}>{label}</button>
  );
  const toggle = (list: string[], set: (l: string[]) => void, v: string, max = 99) =>
    set(list.includes(v) ? list.filter(x => x !== v) : list.length < max ? [...list, v] : list);

  const photoGrid = (list: { url: string }[], max: number, remove: (i: number) => void, add: (f: FileList | null) => void, label: string) => (
    <div className="photos">
      {Array.from({ length: max }).map((_, i) => list[i] ? (
        <div key={i} className="ph full">
          <img src={list[i].url} alt={`${label} ${i + 1}`} />
          {i === 0 && label === 'Photo' && <span className="lead">Main</span>}
          <button className="x" aria-label={`Remove ${label.toLowerCase()}`} onClick={() => remove(i)}>&times;</button>
        </div>
      ) : (
        <div key={i} className="ph"><span className="n">+</span>
          <input type="file" accept="image/*" multiple aria-label={`Add ${label.toLowerCase()}s`} onChange={e => add(e.target.files)} /></div>
      ))}
    </div>
  );

  const preview: Profile = {
    id: uid, first_name: b.first_name, age: +b.age, area_key: areaKey, area_text: typedArea, role: b.role, looking: b.looking,
    budget: b.budget ? +b.budget : null, move_month: b.move_month, vitals, likes, prompts: answered, photo_count: photos.length,
    job: b.job, hometown: b.hometown, languages: langs, room: roomData, room_photo_count: roomPhotos.length,
  };

  if (step === 0) return (
    <div id="join" className="join-landing">
      <div className="join-hero">
        <div className="join-brand"><span className="px">gharwali</span></div>
        <p className="join-tagline">find your flatmate. not just a flat.</p>
        <div className="join-stickers">
          <span className="sticker s1">no creeps</span>
          <span className="sticker s2">women only</span>
          <span className="sticker s3">verified</span>
        </div>
      </div>
      <div className="join-card">
        <h2>Sign in</h2>
        <p>New or returning, just enter your email. We will send a link and a 6-digit code. New here? Next comes a quick live selfie, then your profile and photos.</p>
        <label>Email<input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@email.com" /></label>
        <span className="err" role="alert">{err}</span>
        <button className="btn" disabled={!ok || busy} onClick={() => sendCode()} style={{ width: '100%', marginTop: 8 }}>
          {busy ? 'One sec' : 'Send me a link'}
        </button>
      </div>
      <p className="join-back"><Link href="/street">&#8592; Back to the street</Link></p>
    </div>
  );

  return (
    <div id="join">
      <div className="app">
        <div className="bar">
          {pos > 2 ? <button className="back" aria-label="Back" onClick={() => go(-1)}>&larr;</button>
            : <Link className="back btn ghost" style={{ minHeight: 44, boxShadow: 'none' }} aria-label="Back to the street" href="/street">&larr;</Link>}
          <div className="prog" role="progressbar" aria-valuenow={pos + 1} aria-valuemax={STEPS.length}><i style={{ width: `${((pos + 1) / STEPS.length) * 100}%` }} /></div>
        </div>

        <div className="step">

          {step === 1 && <>
            <h2>Check your inbox</h2>
            <p>We sent a link to <b>{email}</b>. Click it to continue.</p>
            <p style={{ fontSize: 14, opacity: 0.7, marginTop: 8 }}>Or type the 6-digit code from the email:</p>
            <label>Code<input inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={code} onChange={e => setCode(e.target.value)} /></label>
            <button className="chip" type="button" onClick={() => setStep(0)}>Use a different email</button>
          </>}

          {step === 2 && <>
            <h2>The basics</h2>
            <label>First name<input value={b.first_name} onChange={e => setB({ ...b, first_name: e.target.value })} /></label>
            <label>Age<input inputMode="numeric" value={b.age} onChange={e => setB({ ...b, age: e.target.value.replace(/\D/g, '') })} /></label>
            <label>City
              <select value={city} onChange={e => { setCity(e.target.value); setB({ ...b, area_text: '' }); }}>
                {Object.entries(CITY_NAMES).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
              </select>
            </label>
            <label>Area
              <input list="area-list" placeholder="e.g. Bandra, Saket, Koramangala" maxLength={60} value={b.area_text} onChange={e => setB({ ...b, area_text: e.target.value })} />
              <datalist id="area-list">{cityAreas.map(a => <option key={a.key} value={a.name} />)}</datalist>
            </label>
            <div className="grp">I am a</div>
            <div className="chips">{['Working professional', 'Student'].map(r => chip(b.role === r, r, () => setB({ ...b, role: r })))}</div>
            <label>{b.role === 'Student' ? 'What do you study? (optional)' : 'What do you do? (optional)'}<input value={b.job} maxLength={60} onChange={e => setB({ ...b, job: e.target.value })} /></label>
            <label>Hometown (optional)<input value={b.hometown} maxLength={40} onChange={e => setB({ ...b, hometown: e.target.value })} /></label>
            <div className="grp">Languages you speak</div>
            <div className="chips">{LANGUAGES.map(l => chip(langs.includes(l), l, () => toggle(langs, setLangs, l, 5)))}</div>
            <div className="grp">I am looking for</div>
            <div className="chips">{['A flatmate for my flat', 'A flat with a flatmate', 'A flatmate to find a flat with', 'Either'].map(r => chip(b.looking === r, r, () => setB({ ...b, looking: r })))}</div>
            {!hasRoom && <label>Monthly rent budget (Rs)<input inputMode="numeric" value={b.budget} onChange={e => setB({ ...b, budget: e.target.value.replace(/\D/g, '') })} /></label>}
            <label>Moving in<input type="month" value={b.move_month} onChange={e => setB({ ...b, move_month: e.target.value })} /></label>
            <label>Your Instagram or LinkedIn link (only our team sees this, to check you are a real woman)<input type="url" inputMode="url" placeholder="instagram.com/yourname" value={b.social} onChange={e => setB({ ...b, social: e.target.value })} /></label>
            <label>Phone (optional, never shown)<input type="tel" autoComplete="tel" value={b.phone} onChange={e => setB({ ...b, phone: e.target.value })} /></label>
          </>}

          {step === 3 && <>
            <h2>Add 3 to 6 photos</h2>
            <p>Your face in the first one, please. We check it against your selfie.</p>
            {photoGrid(photos, 6, i => setPhotos(photos.filter((_, j) => j !== i)), f => addTo(setPhotos, 6, photos.length, f), 'Photo')}
          </>}

          {step === 4 && <>
            <h2>Your room</h2>
            <p>What you are offering. Rent is shown on your profile.</p>
            <div className="grp">Flat</div>
            <div className="chips">{['1BHK', '2BHK', '3BHK', '4BHK+'].map(r => chip(room.bhk === r, r, () => setRoom({ ...room, bhk: r })))}</div>
            <div className="grp">Furnishing</div>
            <div className="chips">{['Furnished', 'Semi-furnished', 'Unfurnished'].map(r => chip(room.furnished === r, r, () => setRoom({ ...room, furnished: r })))}</div>
            <label>Rent for the room (Rs a month)<input inputMode="numeric" value={room.rent} onChange={e => setRoom({ ...room, rent: e.target.value.replace(/\D/g, '') })} /></label>
            <label>Deposit (Rs, optional)<input inputMode="numeric" value={room.deposit} onChange={e => setRoom({ ...room, deposit: e.target.value.replace(/\D/g, '') })} /></label>
            <div className="grp">Up to 3 room photos (optional)</div>
            {photoGrid(roomPhotos, 3, i => setRoomPhotos(roomPhotos.filter((_, j) => j !== i)), f => addTo(setRoomPhotos, 3, roomPhotos.length, f), 'Room photo')}
          </>}

          {step === 5 && <>
            <h2>Quick live selfie</h2>
            <p>Follow three quick moves so we know you are real. This shows you are a real person. The frame is never shown on your profile.</p>
            {selfie ? <div className="tip"><b>Done.</b> Next, build your profile. Our team reviews every new profile before other women can see it.</div> : <Liveness onPass={(f, c) => { setSelfie(f); setClip(c); }} />}
          </>}

          {step === 6 && <>
            <h2>How you live</h2>
            <p>These show as a quick row on your profile. &ldquo;{NOT_SAY}&rdquo; hides that one.</p>
            {Object.entries(VITALS).map(([k, opts]) => <div key={k}>
              <div className="grp">{k}</div>
              <div className="chips">{[...opts, NOT_SAY].map(o => chip(vitals[k] === o, o, () => setVitals({ ...vitals, [k]: o })))}</div>
            </div>)}
          </>}

          {step === 7 && <>
            <h2>Things you love</h2>
            <p>Pick 3 to 6.</p>
            <div className="chips">{LIKES.map(l => chip(likes.includes(l), l, () => toggle(likes, setLikes, l, 6)))}</div>
          </>}

          {step === 8 && <>
            <h2>Write your profile answers</h2>
            <p>Pick 3 prompts and answer them in your own words. At least one from Living with me or House rules.</p>
            {prompts.map((p, i) => p.q ? (
              <div className="hp" key={i}>
                <div className="hp-top">
                  <button type="button" className="hp-q" onClick={() => { setPickCat(Object.keys(PROMPT_GROUPS)[0]); setPicking(i); }}>{p.q} <span aria-hidden="true">&#9998;</span></button>
                  <button type="button" className="hp-x" aria-label="Remove this prompt" onClick={() => setPrompts(prompts.map((x, j) => j === i ? { q: '', a: '' } : x))}>&times;</button>
                </div>
                <textarea className="hp-a" maxLength={150} placeholder="Write your answer" value={p.a} aria-label={p.q} onChange={e => setPrompts(prompts.map((x, j) => j === i ? { ...x, a: e.target.value } : x))} />
                <div className="count">{p.a.length}/150</div>
              </div>
            ) : (
              <button type="button" className="hp hp-empty" key={i} onClick={() => { setPickCat(Object.keys(PROMPT_GROUPS)[0]); setPicking(i); }}>
                <span>Select a prompt</span><b aria-hidden="true">+</b>
              </button>
            ))}
            {picking !== null && (
              <div className="sheet" role="dialog" aria-modal="true" aria-label="Choose a prompt">
                <div className="in" style={{ maxHeight: '85vh', overflowY: 'auto' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, fontSize: 22 }}>Choose a prompt</h3>
                    <button type="button" className="hp-x" aria-label="Close" onClick={() => setPicking(null)}>&times;</button>
                  </div>
                  <div className="chips" style={{ margin: '12px 0' }}>{Object.keys(PROMPT_GROUPS).map(g => chip(pickCat === g, g, () => setPickCat(g)))}</div>
                  {PROMPT_GROUPS[pickCat].filter(q => !prompts.some((x, j) => j !== picking && x.q === q)).map(q => (
                    <button type="button" key={q} className="hp-opt" onClick={() => { setPrompts(prompts.map((x, j) => j === picking ? { q, a: x.q === q ? x.a : '' } : x)); setPicking(null); }}>{q}</button>
                  ))}
                </div>
              </div>
            )}
          </>}

          {step === 9 && <>
            <h2>This is you</h2>
            <p>Other women see this once your area opens and your selfie is approved.</p>
            <ProfileCard p={preview} media={{ photos: photos.map(x => x.url), room: roomPhotos.map(x => x.url) }} areaName={areaName} cityName={CITY_NAMES[city]} />
          </>}
        </div>
      </div>

      <div className="foot"><div className="in">
        <span className="err" role="alert">{err}</span>
        {step === 2 && !ok && <p className="tip" style={{ marginBottom: 8 }}>Still needed: {[
          !b.first_name.trim() && 'first name', !(+b.age >= 18 && +b.age <= 80) && 'age (18+)', typedArea.length < 2 && 'area',
          !hasRoom && +b.budget < 1000 && 'rent budget (Rs 1,000 or more)', !b.move_month && 'moving-in month', b.social.trim().length < 5 && 'Instagram or LinkedIn link',
        ].filter(Boolean).join(', ')}</p>}
        {step === 8 && !ok && <p className="tip" style={{ marginBottom: 8 }}>Answer 3 prompts, at least one from Living with me or House rules.</p>}
        <button className="btn" disabled={!ok || busy} onClick={() => next ? next() : go(1)}>
          {busy ? 'One sec' : step === 0 ? 'Send me a link' : step === 1 ? 'Verify code' : step === 9 ? 'Finish my profile' : 'Next'}
        </button>
      </div></div>
    </div>
  );
}
