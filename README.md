# HostMath

Free short-term-rental profit calculators plus the paid **Host Profit Toolkit**.

Live status: not yet deployed. Deploy target: Vercel (push to `main` once the GitHub repo exists).

## What it is

Hosts guess their rates. HostMath replaces the guess with four numbers:

- **Airbnb Payout Calculator** — real payout after the platform host fee, cleaning included.
- **Break-Even Occupancy Calculator** — the occupancy floor where a listing stops losing money.
- **Cleaning Fee Margin Calculator** — whether the cleaning fee makes or loses money per turnover.
- **Income Projection Calculator** — monthly and annual net after fees and costs.

Free calculators earn search traffic. The **Host Profit Toolkit ($29, one-time)**
monetizes it: pricing calendar, expense tracker, cleaning-margin tracker,
welcome-book template, and guest-message scripts, sold through Stripe Checkout.

Market snapshot pages (`/markets/[city]`) provide programmatic SEO around the
same math.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Stripe · Jest.

## Run it

```bash
npm install
cp .env.example .env.local   # fill in if you have them; the app runs without
npm run dev                  # http://localhost:3000
```

Without `STRIPE_SECRET_KEY`, the Toolkit checkout returns a clear
"opens at launch" message and the email list becomes the call to action.
Email signups are stored server-side in `.data/subscribers.jsonl` (gitignored).

## Verify

```bash
npm test              # unit tests (calculator math, validation)
npm run lint
npm run build
```

## Agent skills

This project uses the universal agent-skills scaffold: start at
[`SKILLS.md`](SKILLS.md), rules and agents under [`.skills/`](.skills/).
