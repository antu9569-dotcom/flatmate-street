# flatmate street (working name)

A women-only flatmate finder for Indian cities. The front page is a pixel street that changes per city.
Women sign up with an email code, add photos, do a quick live selfie check and join a waitlist for their area.
Matching in an area opens once enough verified women have joined (75 by default).

Built with Next.js, Supabase (database, login, photo storage) and GSAP. Free to run on the Vercel and Supabase free plans.

## Setup, once

1. **Supabase**: create a project at supabase.com, region **Mumbai (ap-south-1)**.
2. In Supabase, open **SQL Editor**, paste all of `supabase/migrations/0001_init.sql` and run it. Then do the same with `0002_profiles_and_matching.sql`.
3. In Supabase, open **Authentication > Emails > Templates > Magic Link** and put the code in the email, for example:
   `<p>Your code is <b>{{ .Token }}</b></p>`. Do the same in the **Confirm signup** template.
4. Optional, for more than a few emails an hour: **Authentication > Emails > SMTP Settings** with a free Resend account.
5. In Supabase, open **Project Settings > API** and keep the tab open: you need the Project URL and the anon public key.
6. **Vercel**: import this GitHub repo. Under **Settings > Environment Variables** add
   `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` with the two values from step 5, then redeploy.
   Never paste these into a chat.
7. Make yourself an admin: sign up once on `/join`, then in the SQL Editor run
   `insert into public.admins (user_id) select id from auth.users where email = 'your email';`
8. Review selfies and open areas at `/admin`.

## Pages

- `/` the street. `?ref=CODE` remembers who invited her.
- `/join` sign-up: email code, basics, 3 to 6 photos, live selfie, how you live, likes, 3 prompts, preview, then the waitlist with an invite link.
- `/browse` once her selfie is approved and her area is open: one Hinge-style profile at a time. Like a photo or a prompt with an optional note, or pass.
- `/likes` who liked her, what they liked and their note. Like back to match.
- `/chats` her matches, and live chat.
- `/admin` selfie review and area switches.

## The live selfie check

Runs in the browser with Google's open-source MediaPipe face tracker, so it costs nothing.
She does three random moves (blink twice, turn left, turn right, smile), then one front-facing frame is saved.
An admin compares that frame with her photos. It stops a held-up photo; it is weaker than paid services against replayed videos.
Nothing guesses gender from a face.

## Local run

```
npm install
cp .env.example .env.local   # fill in the two values
npm run dev
```
