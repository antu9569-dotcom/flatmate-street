import { createClient } from '@supabase/supabase-js';
import nodemailer from 'nodemailer';

const CITIES: Record<string, string> = { mumbai: 'Mumbai', delhi: 'Delhi', bengaluru: 'Bengaluru', jaipur: 'Jaipur' };
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

async function sendConfirmation(to: string, name: string, city: string) {
  const { SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_USER || !SMTP_PASS) return false;
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  const first = name.split(' ')[0];
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'https://flatmate-street.vercel.app';
  await transport.sendMail({
    from: `Gharwali <${process.env.MAIL_FROM || SMTP_USER}>`,
    to,
    subject: "You're on the Gharwali waitlist",
    text: `Hi ${first},\n\nYou're on the Gharwali waitlist for ${city}.\n\nGharwali helps women in India find flatmates who live the way they do. We'll email you the moment we open in ${city}.\n\nNew in town? Not anymore.\n\nThe Gharwali team\n${site}`,
    html: `<div style="font-family:Arial,Helvetica,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#2A1630">
<p style="display:inline-block;background:#F4A300;border:3px solid #2A1630;padding:4px 12px;font-weight:700;font-size:18px;margin:0 0 20px">gharwali</p>
<h1 style="font-size:24px;margin:0 0 12px">You're on the list, ${esc(first)}!</h1>
<p style="font-size:16px;line-height:1.5">You've joined the Gharwali waitlist for <b>${esc(city)}</b>.</p>
<p style="font-size:16px;line-height:1.5">Gharwali helps women in India find flatmates who live the way they do. We'll email you the moment we open in ${esc(city)}.</p>
<p style="font-size:16px;line-height:1.5;color:#C8175D;font-weight:700">New in town? Not anymore.</p>
<p style="font-size:14px;color:#6b5a70;margin-top:28px">The Gharwali team<br><a href="${site}" style="color:#0B5D5E">${site.replace('https://', '')}</a></p>
</div>`,
  });
  return true;
}

export async function POST(request: Request) {
  let body: { name?: unknown; email?: unknown; city?: unknown };
  try { body = await request.json(); } catch { return Response.json({ error: 'bad_request' }, { status: 400 }); }
  if (!body) return Response.json({ error: 'invalid' }, { status: 400 });
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const city = typeof body.city === 'string' ? body.city : '';
  if (!name || name.length > 80 || email.length > 254 || !EMAIL_RE.test(email) || /[,;<>]/.test(email) || !Object.hasOwn(CITIES, city)) return Response.json({ error: 'invalid' }, { status: 400 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return Response.json({ error: 'unavailable' }, { status: 503 });
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const { error } = await sb.from('early_waitlist').insert({ name, email, city });
  if (error) {
    if (error.code === '23505') return Response.json({ status: 'already' });
    console.error('waitlist insert failed', error);
    return Response.json({ error: 'save_failed' }, { status: 500 });
  }

  let emailed = false;
  try { emailed = await sendConfirmation(email, name, CITIES[city]); }
  catch (e) { console.error('confirmation email failed', e); }
  return Response.json({ status: 'saved', emailed });
}
