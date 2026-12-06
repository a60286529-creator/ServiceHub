# ServiceHub

ServiceHub is a responsive local-service directory for Gurgaon, Haryana. Public visitors can browse approved listings and submit vendor applications. Applications remain private until an authorized admin reviews and publishes them.

## Run locally

```sh
npm install
npm run dev
```

## Shared application setup

1. Create a Supabase project and run every SQL file in `supabase/migrations` in timestamp order in its SQL Editor.
2. In Supabase Authentication, enable email/password sign-in and create your owner account. Register exactly that account as the single ServiceHub admin owner in the Supabase SQL Editor (replace the email):

   ```sql
   do $$
   declare
     owner_user_id uuid;
   begin
     select id into owner_user_id
     from auth.users
     where lower(email) = lower('owner@example.com')
     limit 1;

     if owner_user_id is null then
       raise exception 'Create the owner account before assigning admin access';
     end if;

     insert into public.servicehub_admin_owner (owner_slot, user_id)
     values (true, owner_user_id)
     on conflict (owner_slot) do update set user_id = excluded.user_id;
   end $$;
   ```

   The database has one owner slot, and only its account can pass the admin check. RLS enforces this for every admin read and write; normal users cannot read or change the owner record. To transfer ownership, update the owner slot in the trusted Supabase SQL Editor.
3. Copy `.env.example` to `.env.local` for local development and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` using the Supabase project URL and public anon key. These browser values are protected by row-level security; never put the Supabase service-role key in the frontend.
4. For GitHub Pages builds, add repository **Actions variables** named `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. The deploy workflow injects them at build time.
5. In Supabase **Authentication → URL Configuration**, set the **Site URL** to `https://a60286529-creator.github.io/ServiceHub/`. This ensures account recovery links return to ServiceHub instead of the default localhost URL.

The migrations expose only approved, unblocked vendor records through `vendor_directory`. Pending applications, listing reports and private complaints are visible only to the single owner account. New submissions require vendor consent, default to pending, and do not expose contact details unless contact-display consent was given. Admin data access and writes are enforced by Supabase RLS as well as the UI. The Admin link opens a sign-in page; only the account in `servicehub_admin_owner` can open the dashboard.

Nearby search asks visitors for GPS permission only when they select **Use my GPS**. Their coordinates are used for the distance lookup and are not saved to their profile. Providers can separately opt in to sharing their service location; exact provider coordinates stay private, while the nearby-search function returns only calculated distances. Listings without provider coordinates remain visible after located listings.

Customer feedback is submitted as pending and appears publicly only after an admin approves it. Users can submit feedback from a real provider profile or the community section below Q&A. Admins approve or reject it in the private dashboard. Example feedback on demo profiles is illustrative, labeled, and is not a real customer review; demo listings cannot receive real reviews.

The `20261206182700_complaints_admin_and_profile_blocks.sql` migration adds private complaints and profile blocking. The `20261206194000_single_owner_admin_access.sql` migration restricts admin access to one owner account. Complaints and listing reports are only readable by that owner. Blocking immediately hides a provider from normal and GPS listings; the owner can unblock or permanently delete any genuine provider profile. The admin dashboard also includes clearly labeled demo profiles, complaints and reports; demo entries are examples and cannot be moderated as real submissions.

Favourites and theme/language preferences remain in the visitor's browser. Existing vendor records saved in local storage are not automatically imported into Supabase. Seed/sample cards remain illustrative and are never uploaded as real vendors.

The interface supports English, Hindi, Punjabi, Urdu, Gujarati, Bengali, Marathi, Tamil and Telugu. The home page includes a localized Q&A section covering listings, privacy, registration, reporting and availability. Page-read-aloud controls use browser text-to-speech where available.
