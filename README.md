# APNA VENDOR

APNA VENDOR is a responsive local-service directory for Gurgaon, Haryana. Public visitors can browse approved listings and submit vendor applications. Applications remain private until an authorized admin reviews and publishes them.

## Run locally

```sh
npm install
npm run dev
```

## Shared application setup

1. Create a Supabase project and run `supabase/migrations/20261204181100_initial_schema.sql` in its SQL Editor.
2. In Supabase Authentication, enable email/password sign-in and create an admin user. Promote that specific account using the Supabase SQL Editor (replace the email):

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"apna_role":"admin"}'::jsonb
   where email = 'admin@example.com';
   ```

   Admin authorization reads the trusted `app_metadata.apna_role` claim. Never assign this role from user-editable metadata. Sign out and back in after changing the role so the JWT refreshes.
3. Copy `.env.example` to `.env.local` for local development and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` using the Supabase project URL and public anon key. These browser values are protected by row-level security; never put the Supabase service-role key in the frontend.
4. For GitHub Pages builds, add repository **Actions variables** named `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. The deploy workflow injects them at build time. Add `VITE_ASSISTANT_API_URL` as a variable if using the separately hosted Gemini endpoint.

The migration exposes only approved vendor records through `vendor_directory`. Pending applications and customer reports are visible only to admins. New submissions require vendor consent, default to pending, and do not expose contact details unless contact-display consent was given. Admin data access and writes are enforced by Supabase RLS as well as the UI.

Favourites and theme/language preferences remain in the visitor's browser. Existing vendor records saved in local storage are not automatically imported into Supabase. Seed/sample cards remain illustrative and are never uploaded as real vendors.

The interface supports English, Hindi, Punjabi, Urdu, Gujarati, Bengali, Marathi, Tamil and Telugu. The microphone starts a hands-free voice conversation: the assistant listens, answers aloud, then listens for the next turn until stopped. This uses browser speech recognition and text-to-speech where available; audio may be processed by the browser provider.

## AI assistant setup

The assistant can answer common APNA VENDOR questions and search current vendor listings locally without an API key. Visitors can also opt in to an on-device Qwen3 model for open-ended questions. It requires WebGPU, about 1.4 GB of GPU memory, and a one-time download of approximately 352 MB, cached by the browser. After consent, the app remembers the choice and reloads a successfully cached model when the assistant is next opened instead of asking to download it again. Prompts are processed on the visitor's device. Unsupported devices retain the built-in assistant. The API key for the optional Gemini service is never included in the frontend.

1. Deploy this repository to Vercel. The Vite app uses the root path there and the function is available at `/api/assistant`.
2. Add these Vercel environment variables, then redeploy:
   - `GEMINI_API_KEY`: a key created in Google AI Studio. Keep it as a server-side secret.
   - `ALLOWED_ORIGINS`: comma-separated, exact site origins allowed to call the function (for example `https://your-app.vercel.app`).
   - `GEMINI_MODEL` (optional): model name; defaults to `gemini-4-hydrogen`.
3. If the frontend stays on GitHub Pages, set the repository variable `VITE_ASSISTANT_API_URL` to the deployed function URL (for example `https://your-app.vercel.app/api/assistant`). Add the GitHub Pages origin to `ALLOWED_ORIGINS` too.

Vendor searches, built-in answers, and on-device model prompts stay in the browser. Unmatched questions are sent to Gemini only when the optional endpoint is configured and the visitor has not started the local model; common phone-number, email and API-key patterns are removed where recognized. The assistant also displays a privacy notice—users should not submit private information. The endpoint includes a best-effort per-instance request limit; production deployments should add persistent rate limiting and monitoring.
