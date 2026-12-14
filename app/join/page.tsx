'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { CITY_NAMES, savedCity } from '@/lib/cities';
import Liveness from '@/components/Liveness';

// The real sign-up: email code, her profile, photos, live selfie, then her place on the waitlist.

type Area = { key: string; city: string; name: string };
type Prompt = { q: string; a: string };

const VITALS: Record<string, string[]> = {
  Food: ['Veg', 'Eggetarian', 'Non-veg', 'Vegan'],
  Sleep: ['Early bird', 'Night owl', 'Depends'],
  Cleaning: ['Spotless', 'Tidy enough', 'Relaxed'],
  Guests: ['Rarely', 'Weekends', 'Often'],
  Smoking: ['No', 'Outside only', 'Yes'],
  Drinking: ['No', 'Sometimes', 'Yes'],
  Pets: ['Love them', 'Have one', 'No pets'],
  Work: ['Office', 'Hybrid', 'From home', 'Student'],
};
const LIKES = ['Cooking', 'Chai runs', 'Gym', 'Yoga', 'Reading', 'Movies', 'Music', 'Gaming', 'Plants', 'Travel', 'Art', 'Dancing', 'Running', 'Board games', 'Thrifting', 'Baking'];
const PROMPTS = [
  'My ideal Sunday at home', 'The house rule I will not bend on', 'You will find me in the kitchen making',
  'My flatmate green flag', 'I will always share my', 'A perfect night in looks like', 'Please do not', 'My 2 AM snack',
];
const STEPS = ['Email', 'Code', 'Basics', 'Photos', 'Selfie', 'How you live', 'Likes', 'Prompts', 'Preview'];

async function shrink(file: File): Promise<Blob> {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 1280 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(b => r(b!), 'image/jpeg', 0.85));
}

export default function Join() {
  const [step, setStep] = useState(-1); // -1 = loading
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [uid, setUid] = useState('');
  const [city, setCity] = useState('mumbai');
  const [areas, setAreas] = useState<Area[]>([]);
  const [b, setB] = useState({ first_name: '', age: '', area_key: '', role: 'Working professional', looking: 'Either', budget: '', move_month: '', phone: '' });
  const [photos, setPhotos] = useState<{ blob: Blob; url: string }[]>([]);
  const [selfie, setSelfie] = useState<Blob | null>(null);
  const [vitals, setVitals] = useState<Record<string, string>>({});
  const [likes, setLikes] = useState<string[]>([]);
  const [prompts, setPrompts] = useState<Prompt[]>([{ q: PROMPTS[0], a: '' }, { q: PROMPTS[1], a: '' }, { q: PROMPTS[2], a: '' }]);
  const [wait, setWait] = useState<any>(null);

  useEffect(() => {
    setCity(savedCity());
    if (!supabase) { setStep(0); return; }
    supabase.from('areas').select('key,city,name').order('name').then(({ data }) => setAreas(data || []));
    supabase.auth.getSession().then(async ({ data }) => {
      const u = data.session?.user;
      if (!u) return setStep(0);
      setUid(u.id); setEmail(u.email || '');
      if (!(await loadWaitlist())) setStep(2);
    });
  }, []);

  const cityAreas = useMemo(() => areas.filter(a => a.city === city), [areas, city]);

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
    const { error } = await supabase!.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    if (error) throw error;
    setStep(1);
  });

  const checkCode = () => run(async () => {
    const { data, error } = await supabase!.auth.verifyOtp({ email, token: code.trim(), type: 'email' });
    if (error) throw new Error('That code did not work. Check the latest email and try again.');
    setUid(data.user!.id);
    if (!(await loadWaitlist())) setStep(2);
  });

  function addPhotos(files: FileList | null) {
    if (!files) return;
    Promise.all(Array.from(files).slice(0, 6 - photos.length).map(async f => {
      const blob = await shrink(f);
      return { blob, url: URL.createObjectURL(blob) };
    })).then(list => setPhotos(p => [...p, ...list].slice(0, 6)));
  }

  const finish = () => run(async () => {
    const sb = supabase!;
    // 1. Photos and the selfie frame, each in her own folder.
    for (let i = 0; i < photos.length; i++) {
      const { error } = await sb.storage.from('photos').upload(`${uid}/${i + 1}.jpg`, photos[i].blob, { upsert: true, contentType: 'image/jpeg' });
      if (error) throw error;
    }
    const s = await sb.storage.from('selfies').upload(`${uid}/selfie.jpg`, selfie!, { upsert: true, contentType: 'image/jpeg' });
    if (s.error) throw s.error;
    // 2. Profile and private details.
    const p = await sb.from('profiles').upsert({
      id: uid, first_name: b.first_name.trim(), age: +b.age, area_key: b.area_key, role: b.role, looking: b.looking,
      budget: b.budget ? +b.budget : null, move_month: b.move_month || null, vitals, likes,
      prompts: prompts.filter(x => x.a.trim()), photo_count: photos.length,
    });
    if (p.error) throw p.error;
    if (b.phone) await sb.from('private_details').upsert({ user_id: uid, phone: b.phone });
    // 3. Selfie goes to review, then she joins the waitlist for her area.
    const v = await sb.rpc('submit_selfie');
    if (v.error) throw v.error;
    let ref: string | null = null;
    try { ref = localStorage.getItem('flatmate-ref'); } catch {}
    const w = await sb.from('waitlist').insert({ user_id: uid, area_key: b.area_key, referred_by: ref });
    if (w.error && w.error.code !== '23505') throw w.error;
    await loadWaitlist();
  });

  const ok = [
    /^\S+@\S+\.\S+$/.test(email),
    /^\d{6,8}$/.test(code.trim()),
    b.first_name.trim() && +b.age >= 18 && +b.age <= 80 && b.area_key,
    photos.length >= 3,
    !!selfie,
    Object.keys(VITALS).every(k => vitals[k]),
    likes.length >= 3,
    prompts.filter(x => x.a.trim().length >= 3).length >= 3,
    true,
  ][step];
  const next = [sendCode, checkCode, null, null, null, null, null, null, finish][step];

  if (!supabase) return (
    <div id="join"><div className="center">
      <h2 style={{ fontSize: 32 }}>Almost ready</h2>
      <p className="notice">Sign-up turns on once the database is connected. The steps are in the README.</p>
      <Link className="btn ghost" href="/">Back to the street</Link>
    </div></div>
  );

  if (step === -1) return <div id="join"><div className="center">Loading</div></div>;

  if (step === 99 && wait) {
    const link = `${location.origin}/?ref=${wait.invite_code}`;
    return (
      <div id="join"><div className="center">
        <p className="grp">{wait.area_name}, {CITY_NAMES[wait.city] || wait.city}</p>
        {wait.is_open ? (
          <><div className="big">You are in.</div><p>Matching is open in your area. Your selfie is being checked, and you can start once it is approved.</p></>
        ) : (
          <>
            <div className="big">#{wait.position}</div>
            <p>in line in {wait.area_name}. Matching opens here at {wait.target} verified women. {wait.total} have joined so far.</p>
            <div className="prog" style={{ margin: '12px 0 20px' }}><i style={{ width: `${Math.min(100, (wait.total / wait.target) * 100)}%` }} /></div>
          </>
        )}
        <div className="tip">Invite a friend. When she gets verified, you move up the line. {wait.points > 0 && <b>You have {wait.points} so far.</b>}</div>
        <div className="invite">
          <input readOnly value={link} aria-label="Your invite link" onFocus={e => e.target.select()} />
          <button className="btn" onClick={() => navigator.share ? navigator.share({ url: link }).catch(() => {}) : navigator.clipboard.writeText(link)}>Share</button>
        </div>
        <p style={{ marginTop: 24 }}><Link href="/">Back to the street</Link></p>
      </div></div>
    );
  }

  const chip = (on: boolean, label: string, onClick: () => void) => (
    <button key={label} type="button" className="chip" aria-pressed={on} onClick={onClick}>{label}</button>
  );

  return (
    <div id="join">
      <div className="app">
        <div className="bar">
          {step > 2 ? <button className="back" aria-label="Back" onClick={() => setStep(step - 1)}>&larr;</button>
            : <Link className="back btn ghost" style={{ minHeight: 44, boxShadow: 'none' }} aria-label="Back to the street" href="/">&larr;</Link>}
          <div className="prog" role="progressbar" aria-valuenow={step + 1} aria-valuemax={STEPS.length}><i style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>
        </div>

        <div className="step">
          {step === 0 && <>
            <h2>Hi! What is your email?</h2>
            <p>We will send a 6-digit code. No password to remember.</p>
            <label>Email<input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
          </>}

          {step === 1 && <>
            <h2>Check your inbox</h2>
            <p>Type the code we sent to {email}.</p>
            <label>Code<input inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={code} onChange={e => setCode(e.target.value)} /></label>
            <button className="chip" type="button" onClick={() => setStep(0)}>Use a different email</button>
          </>}

          {step === 2 && <>
            <h2>The basics</h2>
            <label>First name<input value={b.first_name} onChange={e => setB({ ...b, first_name: e.target.value })} /></label>
            <label>Age<input inputMode="numeric" value={b.age} onChange={e => setB({ ...b, age: e.target.value.replace(/\D/g, '') })} /></label>
            <label>City
              <select value={city} onChange={e => { setCity(e.target.value); setB({ ...b, area_key: '' }); }}>
                {Object.entries(CITY_NAMES).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
              </select>
            </label>
            <label>Area
              <select value={b.area_key} onChange={e => setB({ ...b, area_key: e.target.value })}>
                <option value="">Pick one</option>
                {cityAreas.map(a => <option key={a.key} value={a.key}>{a.name}</option>)}
              </select>
            </label>
            <div className="grp">I am a</div>
            <div className="chips">{['Working professional', 'Student'].map(r => chip(b.role === r, r, () => setB({ ...b, role: r })))}</div>
            <div className="grp">I am looking for</div>
            <div className="chips">{['A flatmate for my flat', 'A flat with a flatmate', 'Either'].map(r => chip(b.looking === r, r, () => setB({ ...b, looking: r })))}</div>
            <label>Monthly rent budget (Rs, optional)<input inputMode="numeric" value={b.budget} onChange={e => setB({ ...b, budget: e.target.value.replace(/\D/g, '') })} /></label>
            <label>Moving in (optional)<input type="month" value={b.move_month} onChange={e => setB({ ...b, move_month: e.target.value })} /></label>
            <label>Phone (optional, never shown)<input type="tel" autoComplete="tel" value={b.phone} onChange={e => setB({ ...b, phone: e.target.value })} /></label>
          </>}

          {step === 3 && <>
            <h2>Add 3 to 6 photos</h2>
            <p>Your face in the first one, please. We check it against your selfie.</p>
            <div className="photos">
              {Array.from({ length: 6 }).map((_, i) => photos[i] ? (
                <div key={i} className="ph full">
                  <img src={photos[i].url} alt={`Photo ${i + 1}`} />
                  {i === 0 && <span className="lead">Main</span>}
                  <button className="x" aria-label="Remove photo" onClick={() => setPhotos(photos.filter((_, j) => j !== i))}>&times;</button>
                </div>
              ) : (
                <div key={i} className="ph"><span className="n">+</span>
                  <input type="file" accept="image/*" multiple aria-label="Add photos" onChange={e => addPhotos(e.target.files)} /></div>
              ))}
            </div>
          </>}

          {step === 4 && <>
            <h2>Quick live selfie</h2>
            <p>Follow three quick moves so we know you are real. Only our review team sees this frame. It is never on your profile.</p>
            {selfie ? <div className="tip"><b>Done.</b> Your selfie will be checked against your photos.</div> : <Liveness onPass={setSelfie} />}
          </>}

          {step === 5 && <>
            <h2>How you live</h2>
            {Object.entries(VITALS).map(([k, opts]) => <div key={k}>
              <div className="grp">{k}</div>
              <div className="chips">{opts.map(o => chip(vitals[k] === o, o, () => setVitals({ ...vitals, [k]: o })))}</div>
            </div>)}
          </>}

          {step === 6 && <>
            <h2>Things you love</h2>
            <p>Pick 3 or more.</p>
            <div className="chips">{LIKES.map(l => chip(likes.includes(l), l, () => setLikes(likes.includes(l) ? likes.filter(x => x !== l) : [...likes, l])))}</div>
          </>}

          {step === 7 && <>
            <h2>Three prompts</h2>
            {prompts.map((p, i) => (
              <div className="pr" key={i}>
                <select value={p.q} aria-label={`Prompt ${i + 1}`} onChange={e => setPrompts(prompts.map((x, j) => j === i ? { ...x, q: e.target.value } : x))}>
                  {PROMPTS.filter(q => q === p.q || !prompts.some(x => x.q === q)).map(q => <option key={q}>{q}</option>)}
                </select>
                <textarea maxLength={150} value={p.a} aria-label="Your answer" onChange={e => setPrompts(prompts.map((x, j) => j === i ? { ...x, a: e.target.value } : x))} />
                <div className="count">{p.a.length}/150</div>
              </div>
            ))}
          </>}

          {step === 8 && <>
            <h2>This is you</h2>
            <p>Other women see this once your area opens and your selfie is approved.</p>
            <div className="prof">
              <div className="card"><div className="pic">{photos[0] && <img src={photos[0].url} alt="" />}</div>
                <div className="who"><h3>{b.first_name}, {b.age}</h3><p>{cityAreas.find(a => a.key === b.area_key)?.name}, {CITY_NAMES[city]} &middot; {b.role}</p></div></div>
              <div className="card"><div className="vit">{Object.values(vitals).map(v => <div key={v}>{v}</div>)}</div>
                <div className="likes">{likes.map(l => <span key={l}>{l}</span>)}</div></div>
              {prompts.filter(p => p.a.trim()).map((p, i) => <div key={i}>
                <div className="card"><div className="q"><span>{p.q}</span><div>{p.a}</div></div></div>
                {photos[i + 1] && <div className="card" style={{ marginTop: 12 }}><div className="pic"><img src={photos[i + 1].url} alt="" /></div></div>}
              </div>)}
            </div>
          </>}
        </div>
      </div>

      <div className="foot"><div className="in">
        <span className="err" role="alert">{err}</span>
        <button className="btn" disabled={!ok || busy} onClick={() => next ? next() : setStep(step + 1)}>
          {busy ? 'One sec' : step === 0 ? 'Send code' : step === 1 ? 'Verify' : step === 8 ? 'Join the waitlist' : 'Next'}
        </button>
      </div></div>
    </div>
  );
}
