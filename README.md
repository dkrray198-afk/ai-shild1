# AI Shield (SentriX)

Your AI-powered financial guard — real-time fraud detection for Indian bank SMS, spending thresholds, trusted-contact alerts, and AI insights.

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Demo mode (no Supabase)

Leave `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` empty (or unset). The app runs with local mock data and client-side heuristics — no backend required.

---

## Environment variables

Create `.env.local` (gitignored):

| Variable | Where | Purpose |
| -------- | ----- | ------- |
| `VITE_SUPABASE_URL` | Vite | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Vite | Public anon key |
| `VITE_VAPID_PUBLIC_KEY` | Vite | Web Push public key |

Edge Function secrets (Dashboard → Edge Functions → Secrets, or CLI):

```bash
supabase secrets set OPENAI_API_KEY=sk-...
supabase secrets set VAPID_PUBLIC_KEY=...
supabase secrets set VAPID_PRIVATE_KEY=...
supabase secrets set VAPID_SUBJECT=mailto:you@example.com
supabase secrets set TWILIO_ACCOUNT_SID=AC...
supabase secrets set TWILIO_AUTH_TOKEN=...
supabase secrets set TWILIO_FROM_NUMBER=+1...
```

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are injected automatically by Supabase for Edge Functions.

---

## Supabase setup

### 1. Create a project

1. Create a project at [supabase.com](https://supabase.com).
2. Copy **Project URL** and **anon public** key into `.env.local`.

### 2. Apply the migration

**Option A — SQL Editor**

Paste and run [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql).

**Option B — CLI**

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```

The migration creates:

- Tables: `profiles`, `transactions`, `alerts`, `thresholds`, `trusted_contacts`, `security_timeline`, `push_subscriptions`, `error_logs`
- Indexes + RLS (`auth.uid()` scoped)
- `pgcrypto` + `encrypt_data` / `decrypt_data`
- `handle_new_user` trigger (auto profile on signup)

> The transactions CHECK constraint uses **`transaction_type`** (not `type`).

### 3. Deploy Edge Functions

```bash
npx supabase functions deploy analyze-transaction
npx supabase functions deploy generate-insights
npx supabase functions deploy send-push-notification
npx supabase functions deploy send-sms-notification
npx supabase functions deploy delete-account
```

| Function | Role |
| -------- | ---- |
| `analyze-transaction` | GPT-4o risk score → update txn → high-risk alert + push |
| `generate-insights` | Narrative + recommendations + subscriptions |
| `send-push-notification` | Web Push via VAPID (or stub fetch) |
| `send-sms-notification` | Twilio SMS to trusted contacts |
| `delete-account` | `auth.admin.deleteUser` (service role) |

### 4. Auth providers

In Supabase Auth settings, enable Email and any OAuth providers you need. Set the site URL / redirect URLs to your Vite origin (e.g. `http://localhost:5173` and `/auth/callback`).

---

## Web Push (VAPID)

```bash
npx web-push generate-vapid-keys
```

- Put the **public** key in `.env.local` as `VITE_VAPID_PUBLIC_KEY`.
- Put public + private + subject in Edge Function secrets (`VAPID_*`).

Subscriptions are stored in `push_subscriptions` (`endpoint`, `p256dh`, `auth_key`).

---

## Twilio SMS

1. Create a Twilio account and SMS-capable number.
2. Set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER` as secrets.
3. High-risk / threshold flows call `send-sms-notification` (max **10 SMS / user / day**).

Without Twilio, the client falls back to WhatsApp click-to-chat.

---

## Scripts

| Command | Description |
| ------- | ----------- |
| `npm run dev` | Vite dev server |
| `npm run build` | Typecheck + production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Oxlint |
| `npm run build:apk` | Web build + Capacitor sync + Android debug APK |
| `npm run copy:apk` | Copy built APK into `public/downloads/` |

---

## Android APK (demo)

A debug APK is available for phone installs:

1. Start the web app: `npm run dev`
2. Open the site on your phone (same Wi‑Fi) **or** on desktop
3. Use **Download Android APK** on the Dashboard / Settings
4. Direct file (after build): [`public/downloads/ai-shield-demo.apk`](public/downloads/ai-shield-demo.apk)

### Install on phone

1. Transfer/download the APK
2. Allow **Install unknown apps** for Chrome/Files
3. Open `AI-Shield-Demo.apk` and install

### Rebuild APK after code changes

Requires **JDK 21+** and Android SDK (`ANDROID_HOME`):

```bash
npm run build:apk
```

Output:

- `android/app/build/outputs/apk/debug/app-debug.apk`
- Copied to `public/downloads/ai-shield-demo.apk` for in-app download

---

## Project layout (backend)

```
supabase/
  migrations/
    001_initial_schema.sql
  functions/
    _shared/cors.ts
    analyze-transaction/index.ts
    generate-insights/index.ts
    send-push-notification/index.ts
    send-sms-notification/index.ts
    delete-account/index.ts
public/icons/
  icon.svg
  README.md
```

---

## Security notes

- Never put the **service role** key in Vite env vars.
- SMS snippets are stored in `sms_snippet_encrypted`; encrypt/decrypt with server-derived keys via `encrypt_data` / `decrypt_data`.
- RLS isolates all user rows by `auth.uid()`.
