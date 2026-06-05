# LoopOZone Web

Next.js App Router frontend for LoopOZone, built with JavaScript, React, and Tailwind CSS.

## Architecture

```txt
src/
  app/
    api/                  Next.js route handlers used only for server-side proxy routes
    dashboard/            protected dashboard route
    login/                login route
    sign_in/              onboarding and sign-in completion routes
    globals.css
    layout.jsx
    page.jsx
  components/
    features/
      auth/               auth and onboarding UI components
  services/               browser-side service callers
```

- `src/app/api/` is reserved for actual Next.js API routes and the same-origin proxy.
- `src/services/` contains browser API callers. Services call the internal proxy; the proxy forwards to backend paths without `/api`, for example `http://localhost:5000/auth/send-otp`.
- Use the `@/` import alias for source imports, for example `@/services/auth.service`.
- Do not add placeholder folders or files. Add a file only when the current feature actually uses it.

## Current Routes

- `/` - redirects to `/login`
- `/login` - OTP login UI
- `/sign_in` - sign-in completion UI for unregistered verified contacts
- `/sign_in/account-type` - selling/buying segment UI
- `/sign_in/corporate-details` - corporate onboarding details
- `/sign_in/trader-details` - trader onboarding details
- `/sign_in/personal-details` - individual onboarding details
- `/sign_in/verification-payout` - KYC verification and payout setup
- `/dashboard` - protected dashboard shell

## Environment

Create `.env.local` from `.env.example`:

```bash
LOOPOZONE_API_URL=http://localhost:5000
```

Run the backend on `5000` and this frontend on `3001`. Do not add `/api` to either backend URL.

For production, configure `LOOPOZONE_API_URL` in the hosting provider environment settings. Do not commit production secrets or machine-specific values.

## Commands

```bash
npm install
npm run dev
npm run lint
npm run build
```
