# HostMath

Free short-term-rental profit calculators plus the paid **Host Profit Toolkit**.

Live at https://hostmath-seven.vercel.app, deployed on Vercel.

## What it is

Hosts guess their rates. HostMath replaces the guess with five numbers:

- **Airbnb Payout Calculator** — real payout after the platform host fee, cleaning included.
- **Break-Even Occupancy Calculator** — the occupancy floor where a listing stops losing money.
- **Cleaning Fee Margin Calculator** — whether the cleaning fee makes or loses money per turnover.
- **Income Projection Calculator** — monthly and annual net after fees and costs.
- **Target Nightly Rate Calculator** — the rate that reaches a monthly goal after fees and costs.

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

## Settings

All settings are environment variables; [`.env.example`](.env.example) lists
the names. Pages are built ahead of time, so **redeploy after changing one**.

**Site address.** On Vercel nothing is needed: the build uses the address
Vercel provides. Anywhere else, set `NEXT_PUBLIC_SITE_URL`; a production build
without an address stops with an error.

**Email sign-ups.** Without a store the form is hidden, so nobody is told they
are on a list that does not exist. To open sign-ups on Vercel:

1. Add an Upstash Redis database to the project (Vercel dashboard → Storage).
   It should set `KV_REST_API_URL` and `KV_REST_API_TOKEN`; if the names differ,
   add these two by hand with the REST address and token.
2. Set `SUBSCRIBER_STORE=redis` and redeploy.

Sign-ups are in the hash `hostmath:subscribers`; read them in the Upstash console
with `HGETALL hostmath:subscribers`. In development they go to
`.data/subscribers.jsonl` (gitignored).

**Selling the Toolkit.** The page says "Not on sale yet" and checkout refuses
until all five of these are set:

| Name | What it is |
| --- | --- |
| `TOOLKIT_DOWNLOAD_URL` | `https://` link to the finished product file |
| `STRIPE_SECRET_KEY` | Stripe API key |
| `STRIPE_WEBHOOK_SECRET` | Signing secret of the webhook below |
| `RESEND_API_KEY` | [Resend](https://resend.com) key, for the delivery email |
| `EMAIL_FROM` | Sender, such as `Name <hello@your-domain>`, on a domain verified in Resend |

In Stripe, add a webhook to `https://<site>/api/stripe/webhook` for
`checkout.session.completed` and `checkout.session.async_payment_succeeded`.
After payment the buyer sees the link on the order page and gets it by email;
if the email fails, Stripe calls the webhook again. Orders carry the product id
`host-profit-toolkit`, so one Stripe account can serve several sites. The download link is
the same for every buyer. Try it with Stripe test keys before going live.

## Verify

```bash
npm test              # every test
npm run test:coverage # the same, and fails when coverage drops (CI runs this)
npm run lint
NEXT_PUBLIC_SITE_URL=http://localhost:3000 npm run build
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). AI coding assistants start at
[`SKILLS.md`](SKILLS.md); their rules are in [`.skills/`](.skills/README.md).
