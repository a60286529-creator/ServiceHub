# APNA VENDOR

APNA VENDOR is a responsive local-service discovery prototype for Gurgaon, Haryana.

## Run locally

```sh
npm install
npm run dev
```

## Prototype notes

- The interface supports English, Hindi, Punjabi, Urdu, Gujarati, Bengali, Marathi, Tamil and Telugu.
- The service directory includes 28 categories, including electricians, plumbers, carpenters and mechanics.
- Vendor registrations, favourites, availability changes and submitted reviews are stored in this browser's local storage. They are not shared with a team or backend.
- Example vendor cards are marked **SAMPLE LISTING**. Their approximate distances are illustrative; no contact details or customer reviews are shown for them.
- Vendor contact information is shown only when the vendor has supplied a number and explicitly opted in.
- Admin tools are a local prototype, not an authenticated or secure production dashboard. Configure a backend, review process and access control before launch.
- Text-to-speech uses the browser's speech synthesis voices and depends on browser/device language support.

## AI assistant setup

The chat assistant uses Google's Gemini API through the server-side Vercel Function at `api/assistant.js`. The API key is never included in the frontend.

1. Deploy this repository to Vercel. The Vite app uses the root path there and the function is available at `/api/assistant`.
2. Add these Vercel environment variables, then redeploy:
   - `GEMINI_API_KEY`: a key created in Google AI Studio. Keep it as a server-side secret.
   - `ALLOWED_ORIGINS`: comma-separated, exact site origins allowed to call the function (for example `https://your-app.vercel.app`).
   - `GEMINI_MODEL` (optional): model name; defaults to `gemini-4-hydrogen`.
3. If the frontend stays on GitHub Pages, set the repository variable `VITE_ASSISTANT_API_URL` to the deployed function URL (for example `https://your-app.vercel.app/api/assistant`). Add the GitHub Pages origin to `ALLOWED_ORIGINS` too.

Vendor searches run locally in the browser and are not sent to Gemini. General questions are sent to Gemini; common phone-number, email and API-key patterns are removed where recognized. The assistant also displays a privacy notice—users should not submit private information. The endpoint includes a best-effort per-instance request limit; production deployments should add persistent rate limiting and monitoring.
