# ServiceHub

ServiceHub is a responsive local-service directory for Gurgaon, Haryana. Public visitors can browse approved listings and submit vendor applications. Applications remain private until an authorized admin reviews and publishes them.

## Run locally

```sh
npm install
npm run dev
```

## Shared application setup

1. Create a Supabase project and run every SQL file in `supabase/migrations` in timestamp order in its SQL Editor.
2. In Supabase Authentication, enable email/password sign-in and create an admin user. Promote that specific account using the Supabase SQL Editor (replace the email):

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"apna_role":"admin"}'::jsonb
   where email = 'admin@example.com';
   ```

   Admin authorization reads the trusted `app_metadata.apna_role` claim. Never assign this role from user-editable metadata. Sign out and back in after changing the role so the JWT refreshes.
3. Copy `.env.example` to `.env.local` for local development and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` using the Supabase project URL and public anon key. These browser values are protected by row-level security; never put the Supabase service-role key in the frontend.
4. For GitHub Pages builds, add repository **Actions variables** named `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. The deploy workflow injects them at build time.

The migrations expose only approved, unblocked vendor records through `vendor_directory`. Pending applications, listing reports and private complaints are visible only to admins. New submissions require vendor consent, default to pending, and do not expose contact details unless contact-display consent was given. Admin data access and writes are enforced by Supabase RLS as well as the UI. Assign `app_metadata.apna_role = admin` only to your own trusted account; the Admin link opens a sign-in page, while the dashboard requires that role.

Nearby search asks visitors for GPS permission only when they select **Use my GPS**. Their coordinates are used for the distance lookup and are not saved to their profile. Providers can separately opt in to sharing their service location; exact provider coordinates stay private, while the nearby-search function returns only calculated distances. Listings without provider coordinates remain visible after located listings.

Customer feedback is submitted as pending and appears publicly only after an admin approves it. Users can submit feedback from a real provider profile or the community section below Q&A. Admins approve or reject it in the private dashboard. Example feedback on demo profiles is illustrative, labeled, and is not a real customer review; demo listings cannot receive real reviews.

The `20261206182700_complaints_admin_and_profile_blocks.sql` migration adds private complaints and profile blocking. Complaints and listing reports are only readable by admins. Blocking immediately hides a provider from normal and GPS listings; admins can unblock or permanently delete a provider profile.

Favourites and theme/language preferences remain in the visitor's browser. Existing vendor records saved in local storage are not automatically imported into Supabase. Seed/sample cards remain illustrative and are never uploaded as real vendors.

The interface supports English, Hindi, Punjabi, Urdu, Gujarati, Bengali, Marathi, Tamil and Telugu. The home page includes a localized Q&A section covering listings, privacy, registration, reporting and availability. Page-read-aloud controls use browser text-to-speech where available.
