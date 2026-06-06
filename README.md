# SkillClash

Free Fire tournament platform for Indian players — 50-player pools, wallet payments, admin-managed custom rooms.

## Features

- **Users:** Email/password signup (18+), FF UID & name, wallet top-up (Razorpay), join pools (₹10 entry), join room page (ID/password 10 min before match), kill rewards (₹7/kill), withdrawals
- **Admin:** Create pools, set room ID/password, cancel & full refund, enter kills & credit wallets, approve withdrawals, promote admins
- **Rules:** No refund if no-show; full refund if match cancelled

## Stack (free tier)

| Service | Purpose |
|---------|---------|
| [Vercel](https://vercel.com) | Host Next.js |
| [Supabase](https://supabase.com) | Postgres + Auth |
| [Razorpay](https://razorpay.com) | Wallet top-up (test keys for dev) |

## Setup

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. **SQL Editor** → run `supabase/schema.sql`
3. **Authentication** → enable Email provider
4. Copy **Project URL**, **anon key**, and **service_role key**

### 2. Environment

```bash
cp .env.example .env.local
```

Fill in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=...
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_...
NEXT_PUBLIC_APP_URL=http://localhost:3000
ADMIN_EMAILS=your@gmail.com
```

### 3. Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign up with an email listed in `ADMIN_EMAILS` to get the **Admin** panel.

**Signup / email rate limit:** On the free Supabase plan, auth emails are limited (~4/hour). For local dev, set `SUPABASE_DEV_AUTO_CONFIRM=true` in `.env.local` (included) and restart the dev server. Also turn **OFF** “Confirm email” in Supabase → **Authentication** → **Providers** → **Email**.

### 4. Deploy (Vercel)

1. Push to GitHub
2. Import project on [vercel.com](https://vercel.com)
3. Add the same env vars in Vercel → Settings → Environment Variables
4. Set `NEXT_PUBLIC_APP_URL` to your production URL

### 5. Razorpay

- Use **Test Mode** keys while developing
- Wallet top-up only (not direct pool payment)
- Apply for Live keys after your business KYC; describe as esports tournament fees

## Admin workflow

1. **Create pool** — Admin → New pool (date/time)
2. Players **join** (wallet debited ₹10)
3. When full, **set room ID & password** in pool manage page
4. Players open **Join room** 10 minutes before start
5. After match, enter **kills** → wallets credited
6. If cancelled → **Cancel match & full refund**

## Multiple admins

- Set `ADMIN_EMAILS` for auto-admin on login, or
- Admin → Users → **Make admin**

## License

Private project — SkillClash.
