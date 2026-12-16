# gharwali

A women-only flatmate finder for Indian cities. The front page is a pixel street that changes per city.
Women sign up with an email code, add photos, do a quick live selfie check and join a waitlist for their area.
An area opens once enough verified women have joined (75 by default). There is no matching: any woman can message any profile she can see.

Built with Next.js, Supabase (database, login, photo storage) and GSAP. Free to run on the Vercel and Supabase free plans.

## Setup, once

1. **Supabase**: create a project at supabase.com, region **Mumbai (ap-south-1)**.
2. In Supabase, open **SQL Editor**, paste all of `supabase/migrations/0001_init.sql` and run it. Then do the same with `0002_profiles_and_matching.sql`, `0003_early_waitlist.sql` and `0004_direct_messages_auto_verify.sql`.
3. In Supabase, open **Authentication > Emails > Templates > Magic Link** and put the code in the email, for example:
   `<p>Your code is <b>{{ .Token }}</b></p>`. Do the same in the **Confirm signup** template.
4. **Required for real users**: Supabase's built-in email only reaches your own team (2 an hour). Turn on
   **Authentication > Emails > SMTP Settings** with a Gmail app password (host `smtp.gmail.com`, port `465`).
5. In Supabase, open **Project Settings > API** and keep the tab open: you need the Project URL and the anon public key.
6. **Vercel**: import this GitHub repo. Under **Settings > Environment Variables** add
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` with the two values from step 5, then redeploy.
   Also add `NEXT_PUBLIC_WAITLIST_MODE=true` to show the chai-stall waitlist as the homepage, and
   `SMTP_USER` + `SMTP_PASS` (the same Gmail and app password) so waitlist sign-ups get a confirmation email.
   Never paste these into a chat.
7. Make yourself an admin: sign up once on `/join`, then in the SQL Editor run
   `insert into public.admins (user_id) select id from auth.users where email = 'your email';`
8. Spot-check selfies and open areas at `/admin`.

## Pages

- `/` the chai-stall waitlist when `NEXT_PUBLIC_WAITLIST_MODE=true`, otherwise the street. `/waitlist` and `/street` always show each one.
- `/join` sign-up: email code, basics, 3 to 6 photos, live selfie, how you live, likes, 3 prompts, preview, then the waitlist with an invite link (`/join?ref=CODE`).
- `/browse` once her area is open: one Hinge-style profile at a time. Message her about a photo, a prompt or the whole profile (10 new chats a day), or pass.
- `/chats` her chats, live, with a View profile button.
- `/admin` selfie spot-checks and area switches.

## The live selfie check

Runs in the browser with Google's open-source MediaPipe face tracker, so it costs nothing.
She does three random moves (blink twice, turn left, turn right, smile), then one front-facing frame is saved.
She is approved as soon as the check passes; an admin can spot-check the frame against her photos and reject. It stops a held-up photo; it is weaker than paid services against replayed videos.
Nothing guesses gender from a face.

## Local run

```
npm install
cp .env.example .env.local   # fill in the two values
npm run dev
```
